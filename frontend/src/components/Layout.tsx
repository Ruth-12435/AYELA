import { useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { effacerSession, useSession } from '../hooks/useSession'
import { useTheme } from '../hooks/useTheme'

const liens = [
  { chemin: '/', texte: 'Accueil' },
  { chemin: '/postes', texte: 'Trouver un poste' },
  { chemin: '/declarer', texte: 'Déclarer un objet perdu' },
  { chemin: '/mes-declarations', texte: 'Mes déclarations' },
  { chemin: '/notifications', texte: 'Notifications' },
  { chemin: '/statistiques', texte: 'Statistiques' },
  { chemin: '/connexion', texte: 'Connexion' },
  { chemin: '/mentions-legales', texte: 'Mentions légales' },
]

// Titre affiché à côté de la flèche retour, selon l'adresse de l'écran
const titres: Record<string, string> = {
  '/postes': "Où déposer l'objet ?",
  '/declarer': 'Déclarer un objet perdu',
  '/mes-declarations': 'Mes déclarations',
  '/notifications': 'Notifications',
  '/statistiques': 'Statistiques',
  '/connexion': 'Connexion',
  '/inscription': 'Créer un compte',
  '/mentions-legales': 'Mentions légales',
}

export default function Layout() {
  const [ouvert, setOuvert] = useState(false)
  const { theme, toggle } = useTheme()
  const session = useSession()
  const { pathname } = useLocation()
  const navigate = useNavigate()

  function retour() {
    // Page ouverte directement : pas d'écran précédent, on va à l'accueil
    if (window.history.state?.idx > 0) navigate(-1)
    else navigate('/')
  }

  return (
    <div className="flex min-h-screen flex-col bg-page text-ink">
      <header className="flex items-center gap-3 border-b border-line bg-card px-4 py-3">
        <button
          onClick={() => setOuvert(true)}
          aria-label="Ouvrir le menu"
          className="rounded p-2 text-2xl"
        >
          ☰
        </button>
        <span className="text-lg font-bold text-link">AYELA</span>
        <button
          onClick={toggle}
          aria-label="Changer de thème"
          className="ml-auto rounded p-2 text-xl"
        >
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>
      </header>

      {pathname !== '/' && (
        <div className="flex items-center gap-2 border-b border-line bg-card px-2 py-2">
          <button
            onClick={retour}
            aria-label="Retour"
            className="flex h-11 w-11 items-center justify-center rounded-xl hover:bg-soft"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M15 6l-6 6 6 6" />
            </svg>
          </button>
          <h1 className="text-xl font-bold">{titres[pathname] ?? 'Page introuvable'}</h1>
        </div>
      )}

      {ouvert && (
        <div
          className="fixed inset-0 z-40 bg-black/50"
          onClick={() => setOuvert(false)}
        />
      )}

      <nav
        className={`fixed left-0 top-0 z-50 h-full w-72 bg-card p-4 shadow-lg transition-transform ${
          ouvert ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="mb-4 flex items-center justify-between">
          <span className="text-lg font-bold text-link">AYELA</span>
          <button
            onClick={() => setOuvert(false)}
            aria-label="Fermer le menu"
            className="rounded p-2 text-xl"
          >
            ✕
          </button>
        </div>

        <ul className="space-y-1">
          {liens
            .filter((lien) => !(session && lien.chemin === '/connexion'))
            .map((lien) => (
              <li key={lien.chemin}>
                <NavLink
                  to={lien.chemin}
                  end={lien.chemin === '/'}
                  onClick={() => setOuvert(false)}
                  className={({ isActive }) =>
                    `block rounded px-3 py-2 ${
                      isActive
                        ? 'bg-soft font-semibold text-link'
                        : 'hover:bg-soft'
                    }`
                  }
                >
                  {lien.texte}
                </NavLink>
              </li>
            ))}
        </ul>

        {session && (
          <div className="mt-4 border-t border-line pt-4">
            <p className="px-3 text-sm text-muted">
              Connecté : {session.citoyen.prenomCitoyen} {session.citoyen.nomCitoyen}
            </p>
            <button
              onClick={effacerSession}
              className="mt-2 block w-full rounded px-3 py-2 text-left hover:bg-soft"
            >
              Se déconnecter
            </button>
          </div>
        )}
      </nav>

      <main className="fond-illustre flex-1">
        <Outlet />
      </main>
    </div>
  )
}