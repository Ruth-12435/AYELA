import { Link } from 'react-router-dom'

// Écran « Page introuvable » (adresse qui n'existe pas)
export default function Introuvable() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-3 p-8 text-center">
      <div className="text-7xl font-extrabold text-link">404</div>
      <h1 className="text-2xl font-extrabold">Page introuvable</h1>
      <p className="text-muted">Cette page n'existe pas ou a été déplacée.</p>
      <Link to="/" className="mt-2 block w-full rounded-2xl bg-blue px-4 py-3 font-bold text-white">
        Retour à l'accueil
      </Link>
    </div>
  )
}
