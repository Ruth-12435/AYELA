import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useSession } from '../hooks/useSession'

// Entoure les écrans qui demandent un compte : sans session, on va à la connexion
// en retenant l'écran voulu pour y revenir ensuite.
export default function RouteProtegee() {
  const session = useSession()
  const { pathname } = useLocation()

  if (!session) {
    return <Navigate to="/connexion" replace state={{ apres: pathname }} />
  }
  return <Outlet />
}
