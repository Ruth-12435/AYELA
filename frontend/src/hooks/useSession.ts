import { useSyncExternalStore } from 'react'
import { clientRequetes } from '../api/client'
import type { Session } from '../api/types'

const CLE = 'ayela-session'
const ecouteurs = new Set<() => void>()

function lire(): string | null {
  try {
    return localStorage.getItem(CLE)
  } catch {
    return null
  }
}

let brut: string | null = lire()

function changer(valeur: string | null) {
  brut = valeur
  // Nouvelle session ou fin de session : on oublie les données de la personne précédente
  clientRequetes.clear()
  try {
    if (valeur) localStorage.setItem(CLE, valeur)
    else localStorage.removeItem(CLE)
  } catch {
    // sans stockage, la session ne dure que le temps de la page
  }
  ecouteurs.forEach((ecouteur) => ecouteur())
}

export function enregistrerSession(session: Session) {
  changer(JSON.stringify(session))
}

export function effacerSession() {
  changer(null)
}

function abonner(ecouteur: () => void) {
  ecouteurs.add(ecouteur)
  return () => {
    ecouteurs.delete(ecouteur)
  }
}

// Jeton de la session en cours (lu hors d'un composant, par exemple dans src/api/http.ts)
export function jetonActuel(): string | null {
  if (!brut) return null
  try {
    return (JSON.parse(brut) as Session).jeton
  } catch {
    return null
  }
}

export function useSession(): Session | null {
  const valeur = useSyncExternalStore(abonner, () => brut)
  return valeur ? (JSON.parse(valeur) as Session) : null
}
