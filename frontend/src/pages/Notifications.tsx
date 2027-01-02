import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { messageGeneral } from '../api/http'
import { marquerNotificationLue } from '../api/notifications'
import type { Notification } from '../api/types'
import ActivationPush from '../components/ActivationPush'
import { Chargement, ErreurChargement } from '../components/Chargement'
import { useNotifications } from '../hooks/useNotifications'
import { depuis } from '../lib/dates'

const DELAI_REPONSE_MS = 5 * 60 * 1000

const titres: Record<Notification['typeNotification'], string> = {
  REMISE: 'Votre objet a été remis',
  CONCORDANCE: 'Correspondance possible',
}

// Écran « Notifications » (citoyen connecté) : on touche une notification pour agir
export default function Notifications() {
  const navigate = useNavigate()
  const client = useQueryClient()
  const liste = useNotifications()
  // Instant d'ouverture de l'écran : sert à savoir si les 5 minutes pour répondre sont passées
  const [ouvertA] = useState(() => Date.now())

  const lecture = useMutation({
    mutationFn: marquerNotificationLue,
    onSuccess: () => client.invalidateQueries({ queryKey: ['notifications'] }),
  })

  function ouvrir(notification: Notification) {
    if (!notification.lue) lecture.mutate(notification.idNotification)
    if (notification.typeNotification === 'REMISE' && notification.idRemise) {
      navigate(`/remises/${notification.idRemise}`, { state: { dateEnvoi: notification.dateEnvoi } })
    } else if (notification.idDeclaration) {
      navigate(`/mes-declarations/${notification.idDeclaration}/postes`)
    }
  }

  return (
    <div className="mx-auto max-w-md space-y-3 p-4">
      <ActivationPush />
      {liste.isPending && <Chargement />}
      {liste.isError && (
        <ErreurChargement message={messageGeneral(liste.error)} onReessayer={() => liste.refetch()} />
      )}
      {liste.data?.length === 0 && (
        <p className="py-4 text-center text-muted">Vous n'avez pas de notification.</p>
      )}

      {liste.data?.map((notification) => {
        const estRemise = notification.typeNotification === 'REMISE'
        const delaiDepasse = estRemise && ouvertA - Date.parse(notification.dateEnvoi) > DELAI_REPONSE_MS
        return (
          <button
            key={notification.idNotification}
            type="button"
            onClick={() => ouvrir(notification)}
            className={`block w-full rounded-2xl border bg-card p-4 text-left ${
              notification.lue ? 'border-line' : 'border-2 border-blue'
            }`}
          >
            <div className="flex items-center gap-2">
              {!notification.lue && (
                <span aria-label="Non lue" className="h-2.5 w-2.5 shrink-0 rounded-full bg-blue" />
              )}
              <div className={notification.lue ? 'font-semibold' : 'font-extrabold'}>
                {titres[notification.typeNotification]}
              </div>
            </div>
            <div className="mt-0.5 text-sm text-muted">{notification.message}</div>
            <div className="mt-1.5 text-xs text-muted">{depuis(notification.dateEnvoi)}</div>

            {estRemise && !delaiDepasse && (
              <>
                <span className="mt-3 block rounded-xl bg-orange px-4 py-3 text-center font-bold text-white">
                  Répondre maintenant
                </span>
                <span className="mt-1.5 block text-center text-xs text-muted">
                  Répondez dans les 5 minutes
                </span>
              </>
            )}
            {estRemise && delaiDepasse && (
              <span className="mt-3 block text-sm font-semibold text-muted">Délai dépassé</span>
            )}
            {!estRemise && (
              <span className="mt-3 block rounded-xl bg-blue px-4 py-3 text-center font-bold text-white">
                Voir les postes
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
