import type { StatutDeclaration } from '../api/types'

const styles: Record<StatutDeclaration, { texte: string; classe: string }> = {
  EN_RECHERCHE: { texte: 'En recherche', classe: 'bg-yellow text-slate-900' },
  RESOLUE: { texte: 'Résolue', classe: 'bg-green text-white' },
  RETIREE: { texte: 'Retirée', classe: 'bg-slate-200 text-slate-700' },
}

// Pastille de couleur qui indique le statut d'une déclaration
export default function BadgeStatut({ statut }: { statut: StatutDeclaration }) {
  const { texte, classe } = styles[statut]
  return (
    <span
      className={`inline-block whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold ${classe}`}
    >
      {texte}
    </span>
  )
}
