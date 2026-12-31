import { useSyncExternalStore } from 'react'

function abonner(ecouteur: () => void) {
  window.addEventListener('online', ecouteur)
  window.addEventListener('offline', ecouteur)
  return () => {
    window.removeEventListener('online', ecouteur)
    window.removeEventListener('offline', ecouteur)
  }
}

// true tant que l'appareil a une connexion
export function useEnLigne(): boolean {
  return useSyncExternalStore(abonner, () => navigator.onLine)
}
