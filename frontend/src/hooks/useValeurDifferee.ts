import { useEffect, useState } from 'react'

// Renvoie la valeur avec un petit retard : sert à attendre la fin de la frappe
// avant de lancer une recherche.
export function useValeurDifferee<T>(valeur: T, delai: number): T {
  const [differee, setDifferee] = useState(valeur)

  useEffect(() => {
    const minuteur = setTimeout(() => setDifferee(valeur), delai)
    return () => clearTimeout(minuteur)
  }, [valeur, delai])

  return differee
}
