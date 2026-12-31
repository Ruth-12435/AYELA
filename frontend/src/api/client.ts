import { QueryClient } from '@tanstack/react-query'

// Gestionnaire de données de toute l'application (une seule instance).
// Il est vidé à chaque connexion et déconnexion, pour ne jamais montrer
// les données d'une personne à la suivante sur le même appareil.
export const clientRequetes = new QueryClient({
  defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } },
})
