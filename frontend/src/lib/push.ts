import { enregistrerAbonnementPush } from '../api/notifications'
import { MODE_DEMO } from '../api/config'

// Clé publique VAPID fournie par l'équipe backend (fichier .env : VITE_VAPID_PUBLIC_KEY=...)
const CLE_VAPID = import.meta.env.VITE_VAPID_PUBLIC_KEY as string | undefined
const CLE_STOCKAGE_DEMO = 'ayela-push-demo'

export type EtatPush = 'non-supporte' | 'refuse' | 'inactif' | 'actif'

export class ErreurPush extends Error {
  code: 'refuse' | 'cle-manquante'
  constructor(code: 'refuse' | 'cle-manquante') {
    super(code)
    this.code = code
  }
}

export function pushSupporte(): boolean {
  if (!('serviceWorker' in navigator) || !('Notification' in window)) return false
  return MODE_DEMO || 'PushManager' in window
}

function lireDemo(): boolean {
  try {
    return localStorage.getItem(CLE_STOCKAGE_DEMO) === '1'
  } catch {
    return false
  }
}

function ecrireDemo(actif: boolean) {
  try {
    if (actif) localStorage.setItem(CLE_STOCKAGE_DEMO, '1')
    else localStorage.removeItem(CLE_STOCKAGE_DEMO)
  } catch {
    // Stockage indisponible : on ignore
  }
}

// Convertit la clé VAPID (base64 « URL-safe ») au format attendu par le navigateur
function versOctets(base64: string): Uint8Array<ArrayBuffer> {
  const rembourrage = '='.repeat((4 - (base64.length % 4)) % 4)
  const propre = (base64 + rembourrage).replace(/-/g, '+').replace(/_/g, '/')
  const brut = atob(propre)
  const octets = new Uint8Array(brut.length)
  for (let i = 0; i < brut.length; i++) octets[i] = brut.charCodeAt(i)
  return octets
}

export async function lireEtatPush(): Promise<EtatPush> {
  if (!pushSupporte()) return 'non-supporte'
  if (Notification.permission === 'denied') return 'refuse'
  if (Notification.permission !== 'granted') return 'inactif'
  if (MODE_DEMO) return lireDemo() ? 'actif' : 'inactif'
  const inscription = await navigator.serviceWorker.ready
  const abonnement = await inscription.pushManager.getSubscription()
  return abonnement ? 'actif' : 'inactif'
}

// Demande l'autorisation, abonne l'appareil et envoie l'abonnement au serveur
export async function activerPush(): Promise<void> {
  const permission = await Notification.requestPermission()
  if (permission !== 'granted') throw new ErreurPush('refuse')
  const inscription = await navigator.serviceWorker.ready

  if (MODE_DEMO) {
    ecrireDemo(true)
    // Notification d'exemple (sans importance si le navigateur la refuse)
    try {
      await inscription.showNotification('AYELA', {
        body: 'Notifications activées. Exemple : Des objets ressemblent à votre déclaration.',
        icon: '/pwa-192x192.png',
        data: { url: '/notifications' },
      })
    } catch {
      // Ignoré : l'activation reste valable
    }
    return
  }

  if (!CLE_VAPID) throw new ErreurPush('cle-manquante')
  let abonnement = await inscription.pushManager.getSubscription()
  if (!abonnement) {
    abonnement = await inscription.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: versOctets(CLE_VAPID),
    })
  }
  const json = abonnement.toJSON()
  await enregistrerAbonnementPush({
    endpoint: abonnement.endpoint,
    cles: { p256dh: json.keys?.p256dh ?? '', auth: json.keys?.auth ?? '' },
  })
}

// Désabonne cet appareil (le serveur retire l'abonnement quand le service de push le signale expiré)
export async function desactiverPush(): Promise<void> {
  if (MODE_DEMO) {
    ecrireDemo(false)
    return
  }
  const inscription = await navigator.serviceWorker.ready
  const abonnement = await inscription.pushManager.getSubscription()
  if (abonnement) await abonnement.unsubscribe()
}
