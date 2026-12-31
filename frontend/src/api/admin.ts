import { MODE_DEMO } from './config'
import {
  changerStatutAgentDemo,
  creerAgentDemo,
  creerPosteDemo,
  listerAgentsDemo,
  listerPostesAdminDemo,
  listerRemisesContesteesDemo,
  reinitialiserMotDePasseDemo,
} from './demoPersonnel'
import { ErreurApi, requete } from './http'
import type { Agent, AgentDemande, Poste, PosteDemande, RemiseContestee } from './types'

export function messageErreurAdmin(erreur: unknown): string {
  if (erreur instanceof ErreurApi && erreur.statut === 409) {
    return 'Cet identifiant est déjà utilisé. Choisissez-en un autre.'
  }
  if (erreur instanceof ErreurApi) return erreur.message
  return 'Impossible de joindre le serveur. Vérifiez votre connexion.'
}

// GET /admin/agents
export function listerAgents(): Promise<Agent[]> {
  if (MODE_DEMO) return listerAgentsDemo()
  return requete<Agent[]>('/admin/agents')
}

// POST /admin/agents
export function creerAgent(demande: AgentDemande): Promise<Agent> {
  if (MODE_DEMO) return creerAgentDemo(demande)
  return requete<Agent>('/admin/agents', { methode: 'POST', corps: demande })
}

// PATCH /admin/agents/{idAgent}/statut
export function changerStatutAgent(idAgent: string, compteActif: boolean): Promise<Agent> {
  if (MODE_DEMO) return changerStatutAgentDemo(idAgent, compteActif)
  return requete<Agent>(`/admin/agents/${idAgent}/statut`, {
    methode: 'PATCH',
    corps: { compteActif },
  })
}

// PUT /admin/agents/{idAgent}/mot-de-passe : nouveau mot de passe de départ, à changer par l'agent
export async function reinitialiserMotDePasse(
  idAgent: string,
  motDePasseProvisoire: string,
): Promise<void> {
  if (MODE_DEMO) return reinitialiserMotDePasseDemo(idAgent, motDePasseProvisoire)
  await requete(`/admin/agents/${idAgent}/mot-de-passe`, {
    methode: 'PUT',
    corps: { motDePasseProvisoire },
  })
}

// GET /admin/postes
export function listerPostesAdmin(): Promise<Poste[]> {
  if (MODE_DEMO) return listerPostesAdminDemo()
  return requete<Poste[]>('/admin/postes')
}

// POST /admin/postes
export function creerPoste(demande: PosteDemande): Promise<Poste> {
  if (MODE_DEMO) return creerPosteDemo(demande)
  return requete<Poste>('/admin/postes', { methode: 'POST', corps: demande })
}

// GET /admin/remises-contestees
export function listerRemisesContestees(): Promise<RemiseContestee[]> {
  if (MODE_DEMO) return listerRemisesContesteesDemo()
  return requete<RemiseContestee[]>('/admin/remises-contestees')
}
