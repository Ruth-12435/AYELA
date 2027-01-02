import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      devOptions: {
        enabled: true,
      },
      // Ajoute la gestion des notifications push (fichier public/push-sw.js) au service worker
      workbox: {
        importScripts: ['push-sw.js'],
      },
      manifest: {
        name: 'AYELA',
        short_name: 'AYELA',
        description: 'Retrouvez vos objets perdus grâce aux commissariats et gendarmeries.',
        lang: 'fr',
        start_url: '/',
        display: 'standalone',
        theme_color: '#1D4ED8',
        background_color: '#ffffff',
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
        ],
      },
    }),
  ],
})