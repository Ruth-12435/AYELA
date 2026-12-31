// Messages affichés pendant le chargement d'une liste ou quand elle n'a pas pu être chargée
export function Chargement({ texte = 'Chargement…' }: { texte?: string }) {
  return (
    <p role="status" className="py-6 text-center text-muted">
      {texte}
    </p>
  )
}

export function ErreurChargement({
  message,
  onReessayer,
}: {
  message: string
  onReessayer: () => void
}) {
  return (
    <div role="alert" className="rounded-xl border border-line bg-card p-4 text-center">
      <p className="text-redt">{message}</p>
      <button
        type="button"
        onClick={onReessayer}
        className="mt-3 rounded-lg bg-blue px-4 py-2 font-semibold text-white"
      >
        Réessayer
      </button>
    </div>
  )
}
