import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useSessionPersonnel } from '../hooks/useSession'
import type { RolePersonnel } from '../api/types'
import { accueilPersonnel, MOT_DE_PASSE_PERSONNEL } from '../lib/personnel'

// Entoure les écrans du personnel.
// - sans session : retour à la connexion du personnel
// - agent qui n'a pas encore choisi son mot de passe : on l'envoie le choisir
// - mauvais rôle (un agent sur un écran de l'administrateur, par exemple) : retour à son accueil
// Le serveur refuse aussi ces accès (403) : cette garde sert à ne pas montrer d'écran inutile.
export default function RouteRole({ role }: { role?: RolePersonnel }) {
  const session = useSessionPersonnel()
  const { pathname } = useLocation()

  if (!session) {
    return <Navigate to="/personnel" replace state={{ apres: pathname }} />
  }
  if (session.doitChangerMotDePasse && pathname !== MOT_DE_PASSE_PERSONNEL) {
    return <Navigate to={MOT_DE_PASSE_PERSONNEL} replace />
  }
  if (role && session.role !== role) {
    return <Navigate to={accueilPersonnel(session.role)} replace />
  }
  return <Outlet />
}
