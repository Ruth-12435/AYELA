import type { TypePoste } from '../api/types'
import { libelleTypePoste } from '../lib/format'

export default function BadgeTypePoste({ type }: { type: TypePoste }) {
  return (
    <span
      className={`inline-block whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold text-white ${
        type === 'COMMISSARIAT' ? 'bg-blue' : 'bg-navy'
      }`}
    >
      {libelleTypePoste(type)}
    </span>
  )
}
