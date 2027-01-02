import { MODE_DEMO } from './config'
import { listerNotificationsDemo, marquerNotificationLueDemo, repondreRemiseDemo } from './demo'
import { requete } from './http'
import type { Notification, Remise, ReponseCitoyen } from './types'

// GET /notifications
export function listerNotifications(): Promise<Notification[]> {
  if (MODE_DEMO) return listerNotificationsDemo()
  return requete<Notification[]>('/notifications')
}

// PUT /remises/{idRemise}/reponse
export function repondreRemise(idRemise: string, reponse: ReponseCitoyen): Promise<Remise> {
  if (MODE_DEMO) return repondreRemiseDemo(idRemise, reponse)
  return requete<Remise>(`/remises/${idRemise}/reponse`, {
    methode: 'PUT',
    corps: { reponseCitoyen: reponse },
  })
}

// PUT /notifications/{idNotification}/lue (opération ajoutée au contrat)
export async function marquerNotificationLue(idNotification: string): Promise<void> {
  if (MODE_DEMO) return marquerNotificationLueDemo(idNotification)
  await requete(`/notifications/${idNotification}/lue`, { methode: 'PUT' })
}

export type AbonnementPush = {
  endpoint: string
  cles: { p256dh: string; auth: string }
}

// POST /notifications/abonnement : enregistre cet appareil pour recevoir les notifications push
export async function enregistrerAbonnementPush(abonnement: AbonnementPush): Promise<void> {
  if (MODE_DEMO) return
  await requete('/notifications/abonnement', { methode: 'POST', corps: abonnement })
}
