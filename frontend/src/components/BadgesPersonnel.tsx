import type { StatutObjet } from '../api/types'

const styles: Record<StatutObjet, { texte: string; classe: string }> = {
  EN_STOCK: { texte: 'En stock', classe: 'bg-yellow text-slate-900' },
  REMIS: { texte: 'Remis', classe: 'bg-green text-white' },
}

// Pastille du statut d'un objet : En stock ou Remis
export function BadgeStatutObjet({ statut }: { statut: StatutObjet }) {
  const { texte, classe } = styles[statut]
  return (
    <span className={`inline-block whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold ${classe}`}>
      {texte}
    </span>
  )
}

// Pastille du compte d'un agent : Actif ou Désactivé
export function BadgeCompte({ actif }: { actif: boolean }) {
  return (
    <span
      className={`inline-block whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold ${
        actif ? 'bg-green text-white' : 'bg-slate-200 text-slate-700'
      }`}
    >
      {actif ? 'Actif' : 'Désactivé'}
    </span>
  )
}
