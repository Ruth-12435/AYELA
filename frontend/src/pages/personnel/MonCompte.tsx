import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { changerMotDePasse, messageErreurPersonnel } from '../../api/personnel'
import { accueilPersonnel } from '../../lib/personnel'
import { enregistrerSessionPersonnel, useSessionPersonnel } from '../../hooks/useSession'
import { classeBouton, classeChamp } from '../../lib/styles'
import {
  schemaChangementMotDePasse,
  type ChampChangementMotDePasse,
} from '../../lib/schemas'

// « Mon compte » : informations du compte et changement du mot de passe.
// Pour un agent qui vient d'être créé (ou dont le mot de passe a été réinitialisé),
// c'est le seul écran accessible : il doit choisir son propre mot de passe.
export default function MonCompte() {
  const session = useSessionPersonnel()
  const navigate = useNavigate()
  const [erreur, setErreur] = useState('')
  const [succes, setSucces] = useState(false)
  const [chargement, setChargement] = useState(false)

  const { register, handleSubmit, reset, formState } = useForm<ChampChangementMotDePasse>({
    resolver: zodResolver(schemaChangementMotDePasse),
  })

  if (!session) return null
  const obligatoire = session.doitChangerMotDePasse

  async function valider(valeurs: ChampChangementMotDePasse) {
    if (!session) return
    setErreur('')
    setSucces(false)
    setChargement(true)
    try {
      await changerMotDePasse(valeurs.ancienMotDePasse, valeurs.nouveauMotDePasse)
      enregistrerSessionPersonnel({ ...session, doitChangerMotDePasse: false })
      if (obligatoire) {
        navigate(accueilPersonnel(session.role), { replace: true })
      } else {
        reset()
        setSucces(true)
      }
    } catch (e) {
      setErreur(messageErreurPersonnel(e))
    } finally {
      setChargement(false)
    }
  }

  const erreurs = formState.errors

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="text-2xl font-bold">{obligatoire ? 'Choisissez votre mot de passe' : 'Mon compte'}</h1>

      {obligatoire && (
        <p role="note" className="mt-4 rounded-xl bg-yellow p-3 text-sm font-medium text-slate-900">
          C'est votre première connexion (ou votre mot de passe a été réinitialisé). Choisissez un
          mot de passe que vous êtes seul à connaître pour continuer.
        </p>
      )}

      <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 rounded-xl border border-line bg-card p-4">
        <dt className="text-muted">Nom</dt>
        <dd className="font-semibold">{session.nom}</dd>
        <dt className="text-muted">Rôle</dt>
        <dd>{session.role === 'ADMIN' ? 'Administrateur' : 'Agent de poste'}</dd>
        {session.poste && (
          <>
            <dt className="text-muted">Poste</dt>
            <dd>{session.poste.nomPoste}</dd>
          </>
        )}
      </dl>

      <form onSubmit={handleSubmit(valider)} className="mt-8 space-y-4" noValidate>
        <h2 className="text-lg font-bold">
          {obligatoire ? 'Nouveau mot de passe' : 'Changer mon mot de passe'}
        </h2>

        <div>
          <label htmlFor="ancien" className="mb-1 block font-medium">
            {obligatoire ? 'Mot de passe reçu' : 'Mot de passe actuel'}
          </label>
          <input
            id="ancien"
            type="password"
            autoComplete="current-password"
            className={classeChamp}
            {...register('ancienMotDePasse')}
          />
          {erreurs.ancienMotDePasse && (
            <p className="mt-1 text-sm text-redt">{erreurs.ancienMotDePasse.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="nouveau" className="mb-1 block font-medium">
            Nouveau mot de passe
          </label>
          <input
            id="nouveau"
            type="password"
            autoComplete="new-password"
            className={classeChamp}
            {...register('nouveauMotDePasse')}
          />
          <p className="mt-1 text-xs text-muted">8 caractères au minimum.</p>
          {erreurs.nouveauMotDePasse && (
            <p className="text-sm text-redt">{erreurs.nouveauMotDePasse.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="confirmation" className="mb-1 block font-medium">
            Confirmer le nouveau mot de passe
          </label>
          <input
            id="confirmation"
            type="password"
            autoComplete="new-password"
            className={classeChamp}
            {...register('confirmation')}
          />
          {erreurs.confirmation && (
            <p className="mt-1 text-sm text-redt">{erreurs.confirmation.message}</p>
          )}
        </div>

        {erreur && (
          <p role="alert" className="text-sm text-redt">
            {erreur}
          </p>
        )}
        {succes && (
          <p role="status" className="rounded-xl bg-green p-3 text-sm font-medium text-white">
            Votre mot de passe a été modifié.
          </p>
        )}

        <button type="submit" disabled={chargement} className={classeBouton}>
          {chargement ? 'Enregistrement…' : 'Enregistrer le mot de passe'}
        </button>
      </form>
    </div>
  )
}
