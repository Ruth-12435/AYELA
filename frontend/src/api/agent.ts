import { jetonActuel } from '../hooks/useSession'
import { API_URL, MODE_DEMO } from './config'
import {
  creerObjetDemo,
  lireObjetDemo,
  listerDeclarationsAgentDemo,
  listerObjetsDemo,
  modifierObjetDemo,
  remettreObjetDemo,
} from './demoPersonnel'
import { ErreurApi, requete } from './http'
import type { DeclarationAgent, Objet, ObjetDemande, Remise, StatutObjet } from './types'

function versFormulaire(demande: ObjetDemande): FormData {
  const formulaire = new FormData()
  formulaire.append('typeObjetTrouve', demande.typeObjetTrouve)
  formulaire.append('descriptionObjet', demande.descriptionObjet)
  formulaire.append('dateDecouverte', demande.dateDecouverte)
  formulaire.append('communeDecouverte', demande.communeDecouverte)
  if (demande.signesDistinctifs) formulaire.append('signesDistinctifs', demande.signesDistinctifs)
  if (demande.nomSurDocument) formulaire.append('nomSurDocument', demande.nomSurDocument)
  if (demande.photo) formulaire.append('photo', demande.photo)
  return formulaire
}

// GET /agent/objets : les objets du poste de l'agent connecté
export function listerObjets(statut?: StatutObjet): Promise<Objet[]> {
  if (MODE_DEMO) return listerObjetsDemo(statut)
  return requete<Objet[]>('/agent/objets', { query: { statut } })
}

// GET /agent/objets/{idObjet}
export function lireObjet(idObjet: string): Promise<Objet> {
  if (MODE_DEMO) return lireObjetDemo(idObjet)
  return requete<Objet>(`/agent/objets/${idObjet}`)
}

// POST /agent/objets (formulaire avec photo facultative)
export function creerObjet(demande: ObjetDemande): Promise<Objet> {
  if (MODE_DEMO) return creerObjetDemo(demande)
  return requete<Objet>('/agent/objets', { methode: 'POST', formulaire: versFormulaire(demande) })
}

// PUT /agent/objets/{idObjet}
export function modifierObjet(idObjet: string, demande: ObjetDemande): Promise<Objet> {
  if (MODE_DEMO) return modifierObjetDemo(idObjet, demande)
  return requete<Objet>(`/agent/objets/${idObjet}`, {
    methode: 'PUT',
    formulaire: versFormulaire(demande),
  })
}

// GET /agent/declarations : déclarations en recherche, pour choisir celle du citoyen présent
export function listerDeclarationsAgent(): Promise<DeclarationAgent[]> {
  if (MODE_DEMO) return listerDeclarationsAgentDemo()
  return requete<DeclarationAgent[]>('/agent/declarations')
}

// POST /agent/remises
export function remettreObjet(idObjet: string, idDeclaration: string): Promise<Remise> {
  if (MODE_DEMO) return remettreObjetDemo(idObjet, idDeclaration)
  return requete<Remise>('/agent/remises', {
    methode: 'POST',
    corps: { idObjet, idDeclaration },
  })
}

// La photo d'un objet n'est visible que par un agent connecté : le navigateur ne peut pas
// envoyer le jeton avec une simple balise <img>, on la télécharge donc avec le jeton.
export async function chargerPhoto(url: string): Promise<string> {
  if (url.startsWith('blob:') || url.startsWith('data:')) return url
  const jeton = jetonActuel()
  const reponse = await fetch(new URL(url, API_URL), {
    headers: jeton ? { Authorization: `Bearer ${jeton}` } : {},
  })
  if (!reponse.ok) throw new ErreurApi(reponse.status, 'Photo indisponible.')
  return URL.createObjectURL(await reponse.blob())
}
