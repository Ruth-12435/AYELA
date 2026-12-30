import { API_URL, MODE_DEMO } from './config'
import type { Session } from './types'

export class ErreurApi extends Error {
  statut: number

  constructor(statut: number, message: string) {
    super(message)
    this.statut = statut
  }
}

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

async function appeler<T>(chemin: string, corps: unknown): Promise<T | null> {
  const reponse = await fetch(`${API_URL}${chemin}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(corps),
  })

  const texte = await reponse.text()
  const donnees = texte ? JSON.parse(texte) : null

  if (!reponse.ok) {
    throw new ErreurApi(reponse.status, donnees?.message ?? 'Une erreur est survenue.')
  }
  return donnees as T | null
}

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
  await appeler('/auth/otp', { telephone, motif })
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
  return (await appeler<Session>('/auth/connexion', { telephone, code })) as Session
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
  return (await appeler<Session>('/auth/inscription', donnees)) as Session
}

export async function envoyerPhoto(jeton: string, fichier: File): Promise<void> {
  if (MODE_DEMO) {
    await pause(300)
    return
  }
  const corps = new FormData()
  corps.append('photo', fichier)
  const reponse = await fetch(`${API_URL}/citoyens/moi/photo`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${jeton}` },
    body: corps,
  })
  if (!reponse.ok) {
    throw new ErreurApi(
      reponse.status,
      reponse.status === 413 ? 'La photo est trop lourde.' : 'La photo n’a pas été enregistrée.',
    )
  }
}