// Pastille rouge avec un nombre, comme sur WhatsApp. N'affiche rien si le nombre est 0.
export default function PastilleNombre({
  nombre,
  className = '',
}: {
  nombre: number
  className?: string
}) {
  if (nombre <= 0) return null
  return (
    <span
      aria-hidden="true"
      className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-red px-1.5 text-xs font-bold text-white ${className}`}
    >
      {nombre > 99 ? '99+' : nombre}
    </span>
  )
}
