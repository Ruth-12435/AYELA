import { MODE_DEMO } from './config'
import { lireStatistiquesDemo } from './demo'
import { requete } from './http'
import type { Statistiques } from './types'

// GET /statistiques
export function lireStatistiques(): Promise<Statistiques> {
  if (MODE_DEMO) return lireStatistiquesDemo()
  return requete<Statistiques>('/statistiques')
}
