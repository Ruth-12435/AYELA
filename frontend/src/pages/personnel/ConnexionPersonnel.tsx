import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { MODE_DEMO } from '../../api/config'
import { connecterPersonnel, messageErreurPersonnel } from '../../api/personnel'
import { accueilPersonnel, MOT_DE_PASSE_PERSONNEL } from '../../lib/personnel'
import { enregistrerSessionPersonnel, useSessionPersonnel } from '../../hooks/useSession'
import { classeBouton, classeChamp } from '../../lib/styles'
import { schemaConnexionPersonnel, type ChampConnexionPersonnel } from '../../lib/schemas'

// Connexion des agents de poste et de l'administrateur : identifiant + mot de passe.
// Le rôle vient du compte : il n'y a qu'un seul bouton « Se connecter ».
export default function ConnexionPersonnel() {
  const session = useSessionPersonnel()
  const navigate = useNavigate()
  const location = useLocation()
  const [erreur, setErreur] = useState('')
  const [chargement, setChargement] = useState(false)
  const [visible, setVisible] = useState(false)
  const apres = (location.state as { apres?: string } | null)?.apres

  const { register, handleSubmit, formState } = useForm<ChampConnexionPersonnel>({
    resolver: zodResolver(schemaConnexionPersonnel),
  })

  // Déjà connecté : on va directement à son espace
  if (session && !chargement) {
    return <Navigate to={accueilPersonnel(session.role)} replace />
  }

  async function valider(valeurs: ChampConnexionPersonnel) {
    setErreur('')
    setChargement(true)
    try {
      const nouvelle = await connecterPersonnel(valeurs.identifiant, valeurs.motDePasse)
      enregistrerSessionPersonnel(nouvelle)
      if (nouvelle.doitChangerMotDePasse) {
        navigate(MOT_DE_PASSE_PERSONNEL, { replace: true })
      } else {
        const accueil = accueilPersonnel(nouvelle.role)
        // On revient à l'écran voulu seulement s'il appartient à ce rôle
        const prefixe = nouvelle.role === 'ADMIN' ? '/admin' : '/agent'
        navigate(apres?.startsWith(prefixe) ? apres : accueil, { replace: true })
      }
    } catch (e) {
      setErreur(messageErreurPersonnel(e))
      setChargement(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-page p-4 text-ink">
      <div className="w-full max-w-md rounded-2xl border border-line bg-card p-6 shadow-sm md:p-8">
        <p className="text-2xl font-bold text-link">AYELA</p>
        <h1 className="mt-1 text-xl font-bold">Espace du personnel</h1>
        <p className="mt-1 text-sm text-muted">Agents de poste et administrateur.</p>

        {apres && (
          <p className="mt-4 rounded-xl bg-soft p-3 text-sm">
            Connectez-vous pour accéder à cette page.
          </p>
        )}

        <form onSubmit={handleSubmit(valider)} className="mt-6 space-y-4" noValidate>
          <div>
            <label htmlFor="identifiant" className="mb-1 block font-medium">
              Identifiant
            </label>
            <input
              id="identifiant"
              type="text"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              className={classeChamp}
              {...register('identifiant')}
            />
            {formState.errors.identifiant && (
              <p className="mt-1 text-sm text-redt">{formState.errors.identifiant.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="motDePasse" className="mb-1 block font-medium">
              Mot de passe
            </label>
            <div className="flex gap-2">
              <input
                id="motDePasse"
                type={visible ? 'text' : 'password'}
                autoComplete="current-password"
                className={classeChamp}
                {...register('motDePasse')}
              />
              <button
                type="button"
                onClick={() => setVisible((v) => !v)}
                aria-pressed={visible}
                className="shrink-0 rounded-lg border border-line px-3 text-sm font-semibold"
              >
                {visible ? 'Masquer' : 'Afficher'}
              </button>
            </div>
            {formState.errors.motDePasse && (
              <p className="mt-1 text-sm text-redt">{formState.errors.motDePasse.message}</p>
            )}
          </div>

          {erreur && (
            <p role="alert" className="text-sm text-redt">
              {erreur}
            </p>
          )}

          <button type="submit" disabled={chargement} className={`${classeBouton} w-full`}>
            {chargement ? 'Connexion…' : 'Se connecter'}
          </button>
        </form>

        {MODE_DEMO && (
          <div className="mt-6 rounded-xl bg-soft p-3 text-sm">
            <p className="font-semibold">Mode démonstration</p>
            <ul className="mt-1 space-y-0.5 text-muted">
              <li>Agent : agent.cocody / agent123</li>
              <li>Agent (1re connexion) : agent.nouveau / depart123</li>
              <li>Administrateur : admin / admin123</li>
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}
