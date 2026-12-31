import type { TypePoste } from '../api/types'

const unDecimale = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 })

// « 0,8 km »
export function formaterKm(km: number): string {
  return `${unDecimale.format(km)} km`
}

// « Commissariat » ou « Gendarmerie »
export function libelleTypePoste(type: TypePoste): string {
  return type === 'COMMISSARIAT' ? 'Commissariat' : 'Gendarmerie'
}
