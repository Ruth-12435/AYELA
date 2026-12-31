import { useCallback, useEffect, useState } from 'react'

// Compte à rebours en secondes : `reste` diminue de 1 chaque seconde jusqu'à 0.
// `demarrer()` le relance à la durée donnée.
export function useCompteARebours(duree: number) {
  const [reste, setReste] = useState(0)

  useEffect(() => {
    if (reste <= 0) return
    const minuteur = setTimeout(() => setReste((r) => r - 1), 1000)
    return () => clearTimeout(minuteur)
  }, [reste])

  const demarrer = useCallback(() => setReste(duree), [duree])

  return { reste, demarrer }
}
