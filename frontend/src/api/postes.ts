import { MODE_DEMO } from './config'
import { lireItineraireDemo, lirePosteDemo, listerPostesDemo } from './demo'
import { requete } from './http'
import type { Coordonnees, Itineraire, Poste } from './types'

// GET /postes : les postes les plus proches (avec la position) ou tous les postes
export function listerPostes(options: {
  position?: Coordonnees | null
  q?: string
}): Promise<Poste[]> {
  const { position, q } = options
  // Sans recherche on montre les 5 plus proches ; avec une recherche, jusqu'à 50
  const limite = q ? 50 : 5
  if (MODE_DEMO) return listerPostesDemo({ position, q, limite })
  return requete<Poste[]>('/postes', {
    query: {
      latitude: position?.latitude,
      longitude: position?.longitude,
      limite,
      q,
    },
  })
}

// GET /postes/{idPoste}
export function lirePoste(idPoste: string): Promise<Poste> {
  if (MODE_DEMO) return lirePosteDemo(idPoste)
  return requete<Poste>(`/postes/${idPoste}`)
}

// GET /postes/{idPoste}/itineraire
export function lireItineraire(idPoste: string, position: Coordonnees): Promise<Itineraire> {
  if (MODE_DEMO) return lireItineraireDemo(idPoste, position)
  return requete<Itineraire>(`/postes/${idPoste}/itineraire`, {
    query: { latitude: position.latitude, longitude: position.longitude },
  })
}
