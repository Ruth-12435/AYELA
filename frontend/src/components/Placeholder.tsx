export default function Placeholder({ titre }: { titre: string }) {
  return (
    <div className="p-6">
      <p className="text-muted">{titre} : écran à construire.</p>
    </div>
  )
}