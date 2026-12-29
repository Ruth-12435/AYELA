export default function Placeholder({ titre }: { titre: string }) {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">{titre}</h1>
      <p className="mt-2 text-slate-500">Écran à construire.</p>
    </div>
  )
}