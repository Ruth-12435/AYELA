export default function Placeholder({ titre }: { titre: string }) {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">{titre}</h1>
      <p className="mt-2 text-muted">Écran à construire.</p>
    </div>
  )
}