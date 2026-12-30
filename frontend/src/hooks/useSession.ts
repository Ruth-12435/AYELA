import { useSyncExternalStore } from 'react'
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

export function useSession(): Session | null {
  const valeur = useSyncExternalStore(abonner, () => brut)
  return valeur ? (JSON.parse(valeur) as Session) : null
}