// Gestion des notifications push d'AYELA (chargé par le service worker généré par vite-plugin-pwa).
// Le message reste neutre : il ne révèle ni le type de l'objet ni le poste.

self.addEventListener('push', (evenement) => {
  let donnees = {}
  try {
    donnees = evenement.data ? evenement.data.json() : {}
  } catch {
    donnees = {}
  }
  const titre = donnees.titre || 'AYELA'
  const options = {
    body: donnees.message || 'Des objets ressemblent à votre déclaration.',
    icon: '/pwa-192x192.png',
    badge: '/pwa-192x192.png',
    tag: donnees.idNotification || 'ayela-notification',
    data: { url: donnees.url || '/notifications' },
  }
  evenement.waitUntil(self.registration.showNotification(titre, options))
})

self.addEventListener('notificationclick', (evenement) => {
  evenement.notification.close()
  const adresse = new URL(
    (evenement.notification.data && evenement.notification.data.url) || '/notifications',
    self.location.origin,
  ).href
  evenement.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((fenetres) => {
      for (const fenetre of fenetres) {
        if (fenetre.url.startsWith(self.location.origin) && 'focus' in fenetre) {
          if ('navigate' in fenetre) fenetre.navigate(adresse)
          return fenetre.focus()
        }
      }
      return self.clients.openWindow(adresse)
    }),
  )
})
