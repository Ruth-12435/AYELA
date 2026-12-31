import { useSyncExternalStore } from 'react'
import { clientRequetes } from '../api/client'
import type { Session, SessionPersonnel } from '../api/types'

// Deux sessions possibles sur un même appareil, jamais en même temps :
// celle du citoyen et celle du personnel (agent ou administrateur).
// Chacune reste enregistrée jusqu'à la déconnexion.

function creerStockage<T>(cle: string) {
  const ecouteurs = new Set<() => void>()

  function lire(): string | null {
    try {
      return localStorage.getItem(cle)
    } catch {
      return null
    }
  }

  let brut: string | null = lire()
  // La session lue est gardée en mémoire : tant que le texte ne change pas,
  // on rend le même objet (sinon React croirait à un changement à chaque affichage)
  let lue: { brut: string | null; valeur: T | null } = { brut: null, valeur: null }

  function analyser(): T | null {
    if (lue.brut !== brut) {
      let valeur: T | null = null
      if (brut) {
        try {
          valeur = JSON.parse(brut) as T
        } catch {
          valeur = null
        }
      }
      lue = { brut, valeur }
    }
    return lue.valeur
  }

  function changer(valeur: string | null) {
    brut = valeur
    try {
      if (valeur) localStorage.setItem(cle, valeur)
      else localStorage.removeItem(cle)
    } catch {
      // sans stockage, la session ne dure que le temps de la page
    }
    ecouteurs.forEach((ecouteur) => ecouteur())
  }

  function abonner(ecouteur: () => void) {
    ecouteurs.add(ecouteur)
    return () => {
      ecouteurs.delete(ecouteur)
    }
  }

  return {
    enregistrer: (session: T) => changer(JSON.stringify(session)),
    effacer: () => changer(null),
    lireSession: analyser,
    useValeur: () => useSyncExternalStore(abonner, analyser),
  }
}

const citoyen = creerStockage<Session>('ayela-session')
const personnel = creerStockage<SessionPersonnel>('ayela-session-personnel')

// --- Citoyen -------------------------------------------------------------

export function enregistrerSession(session: Session) {
  clientRequetes.clear()
  personnel.effacer()
  citoyen.enregistrer(session)
}

export function effacerSession() {
  clientRequetes.clear()
  citoyen.effacer()
}

export function useSession(): Session | null {
  return citoyen.useValeur()
}

// --- Personnel (agent ou administrateur) ---------------------------------

export function enregistrerSessionPersonnel(session: SessionPersonnel) {
  clientRequetes.clear()
  citoyen.effacer()
  personnel.enregistrer(session)
}

export function effacerSessionPersonnel() {
  clientRequetes.clear()
  personnel.effacer()
}

export function useSessionPersonnel(): SessionPersonnel | null {
  return personnel.useValeur()
}

// --- Commun -----------------------------------------------------------------

// Jeton de la session en cours (lu hors d'un composant, par exemple dans src/api/http.ts)
export function jetonActuel(): string | null {
  return citoyen.lireSession()?.jeton ?? personnel.lireSession()?.jeton ?? null
}

// Fin de toute session (jeton refusé par le serveur)
export function effacerToutesLesSessions() {
  clientRequetes.clear()
  citoyen.effacer()
  personnel.effacer()
}
