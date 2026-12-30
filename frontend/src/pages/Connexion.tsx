import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { envoyerCode, messageErreur, seConnecter } from '../api/auth'
import { MODE_DEMO } from '../api/config'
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
  const navigate = useNavigate()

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
      navigate('/')
    } catch (e) {
      setErreur(messageErreur(e))
    } finally {
      setChargement(false)
    }
  }

  return (
    <div className="mx-auto max-w-md p-6">
      <h1 className="text-2xl font-bold">Connexion</h1>

      {etape === 'telephone' ? (
        <form
          onSubmit={formTelephone.handleSubmit(envoyer)}
          className="mt-6 space-y-4"
          noValidate
        >
          <label htmlFor="telephone" className="block font-medium">
            Votre numéro de téléphone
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
            <Link to="/inscription" className="font-semibold text-link">
              Créer un compte
            </Link>
          </p>
        </form>
      ) : (
        <form onSubmit={formCode.handleSubmit(valider)} className="mt-6 space-y-4" noValidate>
          <p>
            Entrez le code à 6 chiffres envoyé par SMS au <strong>{telephone}</strong>.
          </p>
          {MODE_DEMO && (
            <p className="text-sm text-muted">Mode démonstration : le code est 123456.</p>
          )}
          <input
            id="code"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            placeholder="123456"
            aria-label="Code reçu par SMS"
            className={`${classeChamp} text-center text-xl tracking-widest`}
            {...formCode.register('code')}
          />
          {formCode.formState.errors.code && (
            <p className="text-sm text-redt">{formCode.formState.errors.code.message}</p>
          )}
          {erreur && <p className="text-sm text-redt">{erreur}</p>}
          <button type="submit" disabled={chargement} className={classeBouton}>
            {chargement ? 'Vérification…' : 'Se connecter'}
          </button>
          <div className="flex justify-between text-sm">
            <button type="button" onClick={renvoyer} disabled={chargement} className="text-link">
              Renvoyer le code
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