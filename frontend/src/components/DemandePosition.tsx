import { demanderPosition, refuserPosition, usePosition } from '../hooks/usePosition'

// Fenêtre « Autoriser l'accès à votre position ? », affichée tant que le citoyen
// n'a pas répondu. Une fois la réponse donnée, elle ne revient plus pendant la visite.
export default function DemandePosition() {
  const position = usePosition()
  if (position.etat !== 'inconnue') return null

  return (
    <div className="fixed inset-0 z-50 flex items-end bg-black/55">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Autorisation de position"
        className="mx-auto w-full max-w-md space-y-3 rounded-t-3xl bg-card p-6 pb-8"
      >
        <h2 className="text-xl font-extrabold">Autoriser l'accès à votre position&nbsp;?</h2>
        <p className="text-muted">
          AYELA s'en sert seulement pour vous montrer les postes les plus proches. Elle n'est pas
          enregistrée.
        </p>
        <button
          type="button"
          onClick={demanderPosition}
          className="min-h-13 w-full rounded-2xl bg-blue px-4 py-3 font-bold text-white"
        >
          Autoriser
        </button>
        <button
          type="button"
          onClick={refuserPosition}
          className="min-h-13 w-full rounded-2xl border-2 border-line bg-card px-4 py-3 font-bold text-ink"
        >
          Refuser
        </button>
      </div>
    </div>
  )
}
