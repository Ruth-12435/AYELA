import { MODE_DEMO } from './config'
import { ErreurApi, pause, requete } from './http'
import type { Session } from './types'

export { ErreurApi }

export function messageErreur(erreur: unknown): string {
  if (erreur instanceof ErreurApi) {
    if (erreur.statut === 404) return 'Aucun compte pour ce numéro. Créez un compte.'
    if (erreur.statut === 409) return 'Un compte existe déjà pour ce numéro.'
    if (erreur.statut === 429) return "Trop d'envois de code. Réessayez plus tard."
    if (erreur.statut === 401) return 'Code incorrect ou expiré.'
    return erreur.message
  }
  return 'Impossible de joindre le serveur. Vérifiez votre connexion.'
}

export async function envoyerCode(
  telephone: string,
  motif: 'CONNEXION' | 'INSCRIPTION',
): Promise<void> {
  if (MODE_DEMO) {
    await pause(500)
    return
  }
  await requete('/auth/otp', { methode: 'POST', corps: { telephone, motif } })
}

export async function seConnecter(telephone: string, code: string): Promise<Session> {
  if (MODE_DEMO) {
    await pause(500)
    if (code !== '123456') throw new ErreurApi(401, 'Code incorrect ou expiré.')
    return {
      jeton: 'jeton-de-demonstration',
      citoyen: {
        idCitoyen: 'demo',
        nomCitoyen: 'Kouassi',
        prenomCitoyen: 'Awa',
        telephoneCitoyen: telephone,
        photoUrl: null,
      },
    }
  }
  return requete<Session>('/auth/connexion', { methode: 'POST', corps: { telephone, code } })
}

export type DonneesInscription = {
  nomCitoyen: string
  prenomCitoyen: string
  telephone: string
  code: string
}

export async function sInscrire(donnees: DonneesInscription): Promise<Session> {
  if (MODE_DEMO) {
    await pause(500)
    if (donnees.code !== '123456') throw new ErreurApi(401, 'Code incorrect ou expiré.')
    return {
      jeton: 'jeton-de-demonstration',
      citoyen: {
        idCitoyen: 'demo',
        nomCitoyen: donnees.nomCitoyen,
        prenomCitoyen: donnees.prenomCitoyen,
        telephoneCitoyen: donnees.telephone,
        photoUrl: null,
      },
    }
  }
  return requete<Session>('/auth/inscription', { methode: 'POST', corps: donnees })
}

export async function envoyerPhoto(jeton: string, fichier: File): Promise<void> {
  if (MODE_DEMO) {
    await pause(300)
    return
  }
  const formulaire = new FormData()
  formulaire.append('photo', fichier)
  try {
    await requete('/citoyens/moi/photo', { methode: 'PUT', formulaire, jeton })
  } catch (e) {
    if (e instanceof ErreurApi && e.statut === 413) {
      throw new ErreurApi(413, 'La photo est trop lourde.')
    }
    throw e
  }
}
