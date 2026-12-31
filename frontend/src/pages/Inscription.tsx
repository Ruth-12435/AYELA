import { useEffect, useState, type ChangeEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { envoyerCode, envoyerPhoto, ErreurApi, messageErreur, sInscrire } from '../api/auth'
import { DELAI_RENVOI_SECONDES, MODE_DEMO, VALIDITE_CODE_MINUTES } from '../api/config'
import { Etoile, MentionObligatoire } from '../components/Obligatoire'
import SaisieCode from '../components/SaisieCode'
import { useCompteARebours } from '../hooks/useCompteARebours'
import { enregistrerSession } from '../hooks/useSession'
import {
  schemaCode,
  schemaInscription,
  type ChampCode,
  type ChampInscription,
} from '../lib/schemas'
import { PREFIXE_PAYS, versFormatInternational } from '../lib/telephone'

const TAILLE_MAX_PHOTO = 5 * 1024 * 1024

const classeChamp =
  'w-full rounded-lg border border-line bg-card px-3 py-3 text-ink placeholder:text-muted'
const classeBouton =
  'w-full rounded-lg bg-blue px-4 py-3 font-semibold text-white disabled:opacity-60'

export default function Inscription() {
  const [etape, setEtape] = useState<'formulaire' | 'code'>('formulaire')
  const [identite, setIdentite] = useState({ nomCitoyen: '', prenomCitoyen: '', telephone: '' })
  const [photo, setPhoto] = useState<File | null>(null)
  const [apercu, setApercu] = useState<string | null>(null)
  const [erreurPhoto, setErreurPhoto] = useState('')
  const [erreur, setErreur] = useState('')
  const [compteExiste, setCompteExiste] = useState(false)
  const [chargement, setChargement] = useState(false)
  const { reste, demarrer } = useCompteARebours(DELAI_RENVOI_SECONDES)
  const navigate = useNavigate()
  const location = useLocation()

  // Écran voulu avant d'être renvoyé ici (accueil par défaut)
  const apres = (location.state as { apres?: string } | null)?.apres ?? '/'

  const formInscription = useForm<ChampInscription>({
    resolver: zodResolver(schemaInscription),
  })
  const formCode = useForm<ChampCode>({ resolver: zodResolver(schemaCode) })

  // Libère l'aperçu de la photo quand il change ou que l'écran se ferme
  useEffect(() => {
    return () => {
      if (apercu) URL.revokeObjectURL(apercu)
    }
  }, [apercu])

  function choisirPhoto(evenement: ChangeEvent<HTMLInputElement>) {
    const fichier = evenement.target.files?.[0]
    setErreurPhoto('')
    if (!fichier) return
    if (!fichier.type.startsWith('image/')) {
      setErreurPhoto('Choisissez un fichier image.')
      return
    }
    if (fichier.size > TAILLE_MAX_PHOTO) {
      setErreurPhoto('La photo ne doit pas dépasser 5 Mo.')
      return
    }
    setPhoto(fichier)
    setApercu(URL.createObjectURL(fichier))
  }

  async function envoyer(valeurs: ChampInscription) {
    setErreur('')
    setCompteExiste(false)
    setChargement(true)
    try {
      const complet = versFormatInternational(valeurs.telephone)
      await envoyerCode(complet, 'INSCRIPTION')
      setIdentite({
        nomCitoyen: valeurs.nomCitoyen,
        prenomCitoyen: valeurs.prenomCitoyen,
        telephone: complet,
      })
      setEtape('code')
      demarrer()
    } catch (e) {
      setErreur(messageErreur(e))
      setCompteExiste(e instanceof ErreurApi && e.statut === 409)
    } finally {
      setChargement(false)
    }
  }

  async function renvoyer() {
    setErreur('')
    setChargement(true)
    try {
      await envoyerCode(identite.telephone, 'INSCRIPTION')
      demarrer()
    } catch (e) {
      setErreur(messageErreur(e))
    } finally {
      setChargement(false)
    }
  }

  async function valider(valeurs: ChampCode) {
    setErreur('')
    setChargement(true)
    try {
      const session = await sInscrire({ ...identite, code: valeurs.code })
      enregistrerSession(session)
      if (photo) {
        try {
          await envoyerPhoto(session.jeton, photo)
        } catch {
          // le compte est créé : la photo pourra être ajoutée plus tard
        }
      }
      navigate(apres, { replace: true })
    } catch (e) {
      setErreur(messageErreur(e))
    } finally {
      setChargement(false)
    }
  }

  const erreurs = formInscription.formState.errors

  return (
    <div className="mx-auto max-w-md p-6">
      <MentionObligatoire />

      {etape === 'formulaire' ? (
        <form
          onSubmit={formInscription.handleSubmit(envoyer)}
          className="mt-6 space-y-4"
          noValidate
        >
          <div>
            <label htmlFor="nom" className="mb-1 block font-medium">
              Nom
              <Etoile />
            </label>
            <input
              id="nom"
              type="text"
              autoComplete="family-name"
              aria-required="true"
              className={classeChamp}
              {...formInscription.register('nomCitoyen')}
            />
            {erreurs.nomCitoyen && (
              <p className="mt-1 text-sm text-redt">{erreurs.nomCitoyen.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="prenom" className="mb-1 block font-medium">
              Prénom
              <Etoile />
            </label>
            <input
              id="prenom"
              type="text"
              autoComplete="given-name"
              aria-required="true"
              className={classeChamp}
              {...formInscription.register('prenomCitoyen')}
            />
            {erreurs.prenomCitoyen && (
              <p className="mt-1 text-sm text-redt">{erreurs.prenomCitoyen.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="telephone" className="mb-1 block font-medium">
              Numéro de téléphone
              <Etoile />
            </label>
            <div className="flex items-center gap-2">
              <span className="rounded-lg border border-line bg-soft px-3 py-3 font-medium">
                {PREFIXE_PAYS}
              </span>
              <input
                id="telephone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                placeholder="07 01 02 03 04"
                aria-required="true"
                className={classeChamp}
                {...formInscription.register('telephone')}
              />
            </div>
            {erreurs.telephone && (
              <p className="mt-1 text-sm text-redt">{erreurs.telephone.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="photo" className="mb-1 block font-medium">
              Photo <span className="font-normal text-muted">(facultative)</span>
            </label>
            <div className="flex items-center gap-4">
              {apercu ? (
                <img
                  src={apercu}
                  alt="Aperçu de votre photo"
                  className="h-20 w-20 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-soft text-3xl">
                  👤
                </div>
              )}
              <input
                id="photo"
                type="file"
                accept="image/*"
                onChange={choisirPhoto}
                className="w-full text-sm text-muted file:mr-3 file:rounded-lg file:border-0 file:bg-soft file:px-3 file:py-2 file:font-medium file:text-link"
              />
            </div>
            {erreurPhoto && <p className="mt-1 text-sm text-redt">{erreurPhoto}</p>}
          </div>

          {erreur && (
            <p className="text-sm text-redt">
              {erreur}{' '}
              {compteExiste && (
                <Link to="/connexion" state={{ apres }} className="font-semibold underline">
                  Se connecter
                </Link>
              )}
            </p>
          )}

          <button type="submit" disabled={chargement} className={classeBouton}>
            {chargement ? 'Envoi…' : 'Recevoir le code'}
          </button>
          <p className="text-center text-muted">
            Vous avez déjà un compte ?{' '}
            <Link to="/connexion" state={{ apres }} className="font-semibold text-link">
              Se connecter
            </Link>
          </p>
        </form>
      ) : (
        <form onSubmit={formCode.handleSubmit(valider)} className="mt-6 space-y-4" noValidate>
          <p>
            Entrez le code à 6 chiffres envoyé par SMS au <strong>{identite.telephone}</strong>.
          </p>
          <p className="text-sm text-muted">
            Ce code est valable {VALIDITE_CODE_MINUTES} minutes.
          </p>
          {MODE_DEMO && (
            <p className="text-sm text-muted">Mode démonstration : le code est 123456.</p>
          )}
          <p className="font-medium">
            Code reçu par SMS
            <Etoile />
          </p>
          <Controller
            control={formCode.control}
            name="code"
            defaultValue=""
            render={({ field }) => (
              <SaisieCode valeur={field.value ?? ''} onChange={field.onChange} />
            )}
          />
          {formCode.formState.errors.code && (
            <p className="text-sm text-redt">{formCode.formState.errors.code.message}</p>
          )}
          {erreur && <p className="text-sm text-redt">{erreur}</p>}
          <button type="submit" disabled={chargement} className={classeBouton}>
            {chargement ? 'Création du compte…' : 'Créer mon compte'}
          </button>
          <div className="flex justify-between text-sm">
            <button
              type="button"
              onClick={renvoyer}
              disabled={chargement || reste > 0}
              className="text-link disabled:opacity-50"
            >
              {reste > 0 ? `Renvoyer le code (${reste} s)` : 'Renvoyer le code'}
            </button>
            <button
              type="button"
              onClick={() => {
                setEtape('formulaire')
                setErreur('')
              }}
              className="text-link"
            >
              Modifier mes informations
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
