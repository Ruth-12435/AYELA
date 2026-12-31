import { effacerToutesLesSessions, jetonActuel } from '../hooks/useSession'
import { API_URL } from './config'

export class ErreurApi extends Error {
  statut: number

  constructor(statut: number, message: string) {
    super(message)
    this.statut = statut
  }
}

type Options = {
  methode?: 'GET' | 'POST' | 'PUT' | 'PATCH'
  corps?: unknown
  formulaire?: FormData
  query?: Record<string, string | number | undefined>
  jeton?: string
}

// Envoie une requête à l'API : ajoute le jeton de la session, lit la réponse JSON,
// et transforme toute réponse en erreur (4xx, 5xx) en ErreurApi.
export async function requete<T>(chemin: string, options: Options = {}): Promise<T> {
  const { methode = 'GET', corps, formulaire, query, jeton: jetonImpose } = options

  const url = new URL(`${API_URL}${chemin}`)
  for (const [cle, valeur] of Object.entries(query ?? {})) {
    if (valeur !== undefined && valeur !== '') url.searchParams.set(cle, String(valeur))
  }

  const entetes: Record<string, string> = {}
  const jeton = jetonImpose ?? jetonActuel()
  if (jeton) entetes.Authorization = `Bearer ${jeton}`

  let body: BodyInit | undefined
  if (formulaire) {
    body = formulaire
  } else if (corps !== undefined) {
    entetes['Content-Type'] = 'application/json'
    body = JSON.stringify(corps)
  }

  const reponse = await fetch(url, { method: methode, headers: entetes, body })

  const texte = await reponse.text()
  let donnees: unknown = null
  if (texte) {
    try {
      donnees = JSON.parse(texte)
    } catch {
      donnees = null
    }
  }

  if (!reponse.ok) {
    // Jeton refusé : la session n'est plus valable, on la supprime
    if (reponse.status === 401 && jeton) effacerToutesLesSessions()
    const message = (donnees as { message?: string } | null)?.message
    throw new ErreurApi(reponse.status, message ?? 'Une erreur est survenue.')
  }
  return donnees as T
}

// Message simple à afficher pour une erreur quelconque
export function messageGeneral(erreur: unknown): string {
  if (erreur instanceof ErreurApi) return erreur.message
  return 'Impossible de joindre le serveur. Vérifiez votre connexion.'
}

export const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
