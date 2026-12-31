// Écran affiché quand l'appareil n'a plus de connexion
export default function HorsLigne() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 p-8 text-center">
      <div className="flex h-24 w-24 items-center justify-center rounded-full bg-soft">
        <svg
          width="42"
          height="42"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M2 8.8a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0" />
          <circle cx="12" cy="19.5" r="1" fill="currentColor" />
          <path d="M3 3l18 18" />
        </svg>
      </div>
      <h1 className="text-2xl font-extrabold">Vous êtes hors ligne</h1>
      <p className="text-muted">Vérifiez votre connexion, puis réessayez.</p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="w-full rounded-xl bg-blue px-4 py-3 font-semibold text-white"
      >
        Réessayer
      </button>
    </div>
  )
}
