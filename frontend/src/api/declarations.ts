import { MODE_DEMO } from './config'
import {
  creerDeclarationDemo,
  listerCorrespondantsDemo,
  listerDeclarationsDemo,
  retirerDeclarationDemo,
} from './demo'
import { requete } from './http'
import type { Coordonnees, Declaration, DeclarationDemande, PosteCorrespondant } from './types'

// POST /declarations
export function creerDeclaration(demande: DeclarationDemande): Promise<Declaration> {
  if (MODE_DEMO) return creerDeclarationDemo(demande)
  return requete<Declaration>('/declarations', { methode: 'POST', corps: demande })
}

// GET /declarations
export function listerDeclarations(): Promise<Declaration[]> {
  if (MODE_DEMO) return listerDeclarationsDemo()
  return requete<Declaration[]>('/declarations')
}

// POST /declarations/{idDeclaration}/retrait (opération ajoutée au contrat : statut RETIREE)
export function retirerDeclaration(idDeclaration: string): Promise<Declaration> {
  if (MODE_DEMO) return retirerDeclarationDemo(idDeclaration)
  return requete<Declaration>(`/declarations/${idDeclaration}/retrait`, { methode: 'POST' })
}

// GET /declarations/{idDeclaration}/postes-correspondants
// Avec la position (paramètres facultatifs ajoutés au contrat), les postes sont triés
// par distance et portent distanceKm et dureeMinutes.
export function listerPostesCorrespondants(
  idDeclaration: string,
  position?: Coordonnees | null,
): Promise<PosteCorrespondant[]> {
  if (MODE_DEMO) return listerCorrespondantsDemo(idDeclaration, position)
  return requete<PosteCorrespondant[]>(`/declarations/${idDeclaration}/postes-correspondants`, {
    query: { latitude: position?.latitude, longitude: position?.longitude },
  })
}
