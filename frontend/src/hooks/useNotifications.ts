import { useQuery } from '@tanstack/react-query'
import { listerNotifications } from '../api/notifications'
import { useSession } from './useSession'

// Notifications du citoyen connecté. Sans notification push, on les relit toutes les 60 secondes.
export function useNotifications() {
  const session = useSession()
  return useQuery({
    queryKey: ['notifications'],
    queryFn: listerNotifications,
    enabled: session !== null,
    refetchInterval: 60_000,
  })
}

// Nombre de notifications pas encore lues (0 si personne n'est connecté)
export function useNombreNonLues(): number {
  const { data } = useNotifications()
  return data ? data.filter((notification) => !notification.lue).length : 0
}
