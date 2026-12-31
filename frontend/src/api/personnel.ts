import { MODE_DEMO } from './config'
import { changerMotDePasseDemo, connecterPersonnelDemo } from './demoPersonnel'
import { ErreurApi, requete } from './http'
import type { SessionPersonnel } from './types'

export function messageErreurPersonnel(erreur: unknown): string {
  if (erreur instanceof ErreurApi) {
    if (erreur.statut === 401) return erreur.message.includes('actuel') ? erreur.message : 'Identifiant ou mot de passe incorrect.'
    if (erreur.statut === 403) return "Ce compte est désactivé. Contactez l'administrateur."
    return erreur.message
  }
  return 'Impossible de joindre le serveur. Vérifiez votre connexion.'
}

// POST /auth/personnel/connexion
export function connecterPersonnel(identifiant: string, motDePasse: string): Promise<SessionPersonnel> {
  if (MODE_DEMO) return connecterPersonnelDemo(identifiant, motDePasse)
  return requete<SessionPersonnel>('/auth/personnel/connexion', {
    methode: 'POST',
    corps: { identifiant, motDePasse },
  })
}

// PUT /auth/personnel/mot-de-passe
export async function changerMotDePasse(
  ancienMotDePasse: string,
  nouveauMotDePasse: string,
): Promise<void> {
  if (MODE_DEMO) return changerMotDePasseDemo(ancienMotDePasse, nouveauMotDePasse)
  await requete('/auth/personnel/mot-de-passe', {
    methode: 'PUT',
    corps: { ancienMotDePasse, nouveauMotDePasse },
  })
}
