import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { envoyerCode, messageErreur, seConnecter } from '../api/auth'
import { DELAI_RENVOI_SECONDES, MODE_DEMO, VALIDITE_CODE_MINUTES } from '../api/config'
import { Etoile, MentionObligatoire } from '../components/Obligatoire'
import SaisieCode from '../components/SaisieCode'
import { useCompteARebours } from '../hooks/useCompteARebours'
import { enregistrerSession } from '../hooks/useSession'
import {
  schemaCode,
  schemaTelephone,
  type ChampCode,
  type ChampTelephone,
} from '../lib/schemas'
import { PREFIXE_PAYS, versFormatInternational } from '../lib/telephone'

const classeChamp =
  'w-full rounded-lg border border-line bg-card px-3 py-3 text-ink placeholder:text-muted'
const classeBouton =
  'w-full rounded-lg bg-blue px-4 py-3 font-semibold text-white disabled:opacity-60'

export default function Connexion() {
  const [etape, setEtape] = useState<'telephone' | 'code'>('telephone')
  const [telephone, setTelephone] = useState('')
  const [erreur, setErreur] = useState('')
  const [chargement, setChargement] = useState(false)
  const { reste, demarrer } = useCompteARebours(DELAI_RENVOI_SECONDES)
  const navigate = useNavigate()
  const location = useLocation()

  // Écran voulu avant d'être renvoyé ici (accueil par défaut)
  const apres = (location.state as { apres?: string } | null)?.apres ?? '/'

  const formTelephone = useForm<ChampTelephone>({ resolver: zodResolver(schemaTelephone) })
  const formCode = useForm<ChampCode>({ resolver: zodResolver(schemaCode) })

  async function envoyer(valeurs: ChampTelephone) {
    setErreur('')
    setChargement(true)
    try {
      const complet = versFormatInternational(valeurs.telephone)
      await envoyerCode(complet, 'CONNEXION')
      setTelephone(complet)
      setEtape('code')
      demarrer()
    } catch (e) {
      setErreur(messageErreur(e))
    } finally {
      setChargement(false)
    }
  }

  async function renvoyer() {
    setErreur('')
    setChargement(true)
    try {
      await envoyerCode(telephone, 'CONNEXION')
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
      const session = await seConnecter(telephone, valeurs.code)
      enregistrerSession(session)
      navigate(apres, { replace: true })
    } catch (e) {
      setErreur(messageErreur(e))
    } finally {
      setChargement(false)
    }
  }

  return (
    <div className="mx-auto max-w-md p-6">
      {apres !== '/' && (
        <p className="mb-4 rounded-xl bg-soft p-3 text-sm">
          Connectez-vous pour accéder à cette page.
        </p>
      )}
      <MentionObligatoire />

      {etape === 'telephone' ? (
        <form
          onSubmit={formTelephone.handleSubmit(envoyer)}
          className="mt-6 space-y-4"
          noValidate
        >
          <label htmlFor="telephone" className="block font-medium">
            Votre numéro de téléphone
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
              {...formTelephone.register('telephone')}
            />
          </div>
          {formTelephone.formState.errors.telephone && (
            <p className="text-sm text-redt">
              {formTelephone.formState.errors.telephone.message}
            </p>
          )}
          {erreur && <p className="text-sm text-redt">{erreur}</p>}
          <button type="submit" disabled={chargement} className={classeBouton}>
            {chargement ? 'Envoi…' : 'Recevoir le code'}
          </button>
          <p className="text-center text-muted">
            Pas encore de compte ?{' '}
            <Link to="/inscription" state={{ apres }} className="font-semibold text-link">
              Créer un compte
            </Link>
          </p>
        </form>
      ) : (
        <form onSubmit={formCode.handleSubmit(valider)} className="mt-6 space-y-4" noValidate>
          <p>
            Entrez le code à 6 chiffres envoyé par SMS au <strong>{telephone}</strong>.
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
            {chargement ? 'Vérification…' : 'Se connecter'}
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
                setEtape('telephone')
                setErreur('')
              }}
              className="text-link"
            >
              Changer de numéro
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
