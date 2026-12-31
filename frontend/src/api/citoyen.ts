import { MODE_DEMO } from './config'
import { changerPhotoDemo, lireProfilDemo } from './demo'
import { envoyerPhoto } from './auth'
import { requete } from './http'
import type { Citoyen } from './types'
import { jetonActuel } from '../hooks/useSession'

// GET /citoyens/moi (en démonstration, on repart du citoyen de la session)
export async function lireMonProfil(base: Citoyen): Promise<Citoyen> {
  if (MODE_DEMO) return lireProfilDemo(base)
  return requete<Citoyen>('/citoyens/moi')
}

// PUT /citoyens/moi/photo
export async function changerMaPhoto(fichier: File): Promise<void> {
  if (MODE_DEMO) return changerPhotoDemo(fichier)
  await envoyerPhoto(jetonActuel() ?? '', fichier)
}
