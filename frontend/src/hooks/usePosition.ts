import { useSyncExternalStore } from 'react'
import type { Coordonnees } from '../api/types'

// Position du citoyen, gardée en mémoire le temps de la visite seulement :
// elle n'est ni enregistrée dans l'appareil, ni envoyée à part pour être conservée.
export type EtatPosition = 'inconnue' | 'accordee' | 'refusee'

type Position = { etat: EtatPosition; coords: Coordonnees | null }

let courante: Position = { etat: 'inconnue', coords: null }
const ecouteurs = new Set<() => void>()

function changer(nouvelle: Position) {
  courante = nouvelle
  ecouteurs.forEach((ecouteur) => ecouteur())
}

function abonner(ecouteur: () => void) {
  ecouteurs.add(ecouteur)
  return () => {
    ecouteurs.delete(ecouteur)
  }
}

export function refuserPosition() {
  changer({ etat: 'refusee', coords: null })
}

// Redemande la question au citoyen (ex. après un refus)
export function oublierPosition() {
  changer({ etat: 'inconnue', coords: null })
}

// Demande la position au navigateur (qui affiche sa propre autorisation)
export function demanderPosition(): Promise<void> {
  return new Promise((resolve) => {
    if (!('geolocation' in navigator)) {
      refuserPosition()
      resolve()
      return
    }
    navigator.geolocation.getCurrentPosition(
      (p) => {
        changer({
          etat: 'accordee',
          coords: { latitude: p.coords.latitude, longitude: p.coords.longitude },
        })
        resolve()
      },
      () => {
        refuserPosition()
        resolve()
      },
      { timeout: 10000, maximumAge: 60000 },
    )
  })
}

export function usePosition(): Position {
  return useSyncExternalStore(abonner, () => courante)
}
