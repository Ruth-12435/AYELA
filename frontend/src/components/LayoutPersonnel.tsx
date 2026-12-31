import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { effacerSessionPersonnel, useSessionPersonnel } from '../hooks/useSession'
import { useEnLigne } from '../hooks/useEnLigne'
import { useTheme } from '../hooks/useTheme'
import HorsLigne from './HorsLigne'
import { MOT_DE_PASSE_PERSONNEL } from '../lib/personnel'

type Lien = { chemin: string; texte: string }

const liensAgent: Lien[] = [
  { chemin: '/agent', texte: 'Tableau de bord' },
  { chemin: '/agent/objets/nouveau', texte: 'Enregistrer un objet' },
  { chemin: '/agent/remise', texte: 'Remettre un objet' },
  { chemin: MOT_DE_PASSE_PERSONNEL, texte: 'Mon compte' },
]

const liensAdmin: Lien[] = [
  { chemin: '/admin/agents', texte: 'Comptes des agents' },
  { chemin: '/admin/postes', texte: 'Postes' },
  { chemin: '/admin/remises-contestees', texte: 'Remises contestées' },
  { chemin: MOT_DE_PASSE_PERSONNEL, texte: 'Mon compte' },
]

// Cadre commun aux écrans de l'agent et de l'administrateur :
// menu fixe à gauche sur ordinateur, menu qui s'ouvre avec ☰ sur téléphone.
export default function LayoutPersonnel() {
  const [ouvert, setOuvert] = useState(false)
  const session = useSessionPersonnel()
  const { theme, toggle } = useTheme()
  const enLigne = useEnLigne()
  const navigate = useNavigate()

  if (!session) return null

  // Tant que l'agent n'a pas choisi son mot de passe, il ne peut aller nulle part ailleurs
  const liens = session.doitChangerMotDePasse ? [] : session.role === 'ADMIN' ? liensAdmin : liensAgent

  function deconnecter() {
    effacerSessionPersonnel()
    navigate('/personnel', { replace: true })
  }

  const menu = (
    <div className="flex h-full flex-col">
      <div className="mb-6">
        <p className="text-lg font-bold text-link">AYELA</p>
        <p className="text-sm text-muted">
          {session.role === 'ADMIN' ? 'Espace administrateur' : 'Espace agent de poste'}
        </p>
      </div>

      <ul className="space-y-1">
        {liens.map((lien) => (
          <li key={lien.chemin}>
            <NavLink
              to={lien.chemin}
              end
              onClick={() => setOuvert(false)}
              className={({ isActive }) =>
                `block rounded-lg px-3 py-2 ${
                  isActive ? 'bg-soft font-semibold text-link' : 'hover:bg-soft'
                }`
              }
            >
              {lien.texte}
            </NavLink>
          </li>
        ))}
      </ul>

      <div className="mt-auto border-t border-line pt-4">
        <p className="px-3 text-sm font-semibold">{session.nom}</p>
        {session.poste && <p className="px-3 text-sm text-muted">{session.poste.nomPoste}</p>}
        <button
          type="button"
          onClick={deconnecter}
          className="mt-2 block w-full rounded-lg px-3 py-2 text-left hover:bg-soft"
        >
          Se déconnecter
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-page text-ink md:flex">
      <aside className="hidden w-64 shrink-0 border-r border-line bg-card p-4 md:block">
        <div className="sticky top-4 h-[calc(100vh-2rem)]">{menu}</div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-3 border-b border-line bg-card px-4 py-3">
          <button
            type="button"
            onClick={() => setOuvert(true)}
            aria-label="Ouvrir le menu"
            className="rounded p-2 text-2xl md:hidden"
          >
            ☰
          </button>
          <span className="text-lg font-bold text-link md:hidden">AYELA</span>
          <button
            type="button"
            onClick={toggle}
            aria-label="Changer de thème"
            className="ml-auto rounded p-2 text-xl"
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
        </header>

        {ouvert && (
          <div className="fixed inset-0 z-40 bg-black/50 md:hidden" onClick={() => setOuvert(false)} />
        )}
        <nav
          aria-label="Menu"
          className={`fixed left-0 top-0 z-50 h-full w-72 bg-card p-4 shadow-lg transition-transform md:hidden ${
            ouvert ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <button
            type="button"
            onClick={() => setOuvert(false)}
            aria-label="Fermer le menu"
            className="absolute right-3 top-3 rounded p-2 text-xl"
          >
            ✕
          </button>
          {menu}
        </nav>

        <main className="flex-1 p-4 md:p-8">
          {!enLigne && <HorsLigne />}
          <div className={enLigne ? '' : 'hidden'}>
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
