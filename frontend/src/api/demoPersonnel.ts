// Fausses données de l'espace du personnel (agents et administrateur), utilisées tant que
// MODE_DEMO est à true. Tout reste en mémoire : un rechargement de la page remet tout à zéro.
import { jetonActuel } from '../hooks/useSession'
import { versIso } from '../lib/dates'
import { ajouterPosteDemo, postes } from './demo'
import { ErreurApi, pause } from './http'
import type {
  Agent,
  AgentDemande,
  DeclarationAgent,
  Objet,
  ObjetDemande,
  Poste,
  PosteDemande,
  Remise,
  RemiseContestee,
  RolePersonnel,
  SessionPersonnel,
  StatutObjet,
} from './types'

function posteDe(idPoste: string): Poste {
  const trouve = postes.find((p) => p.idPoste === idPoste)
  if (!trouve) throw new ErreurApi(404, 'Poste introuvable.')
  return { ...trouve }
}

function ilYaJours(jours: number): string {
  const date = new Date()
  date.setDate(date.getDate() - jours)
  return versIso(date)
}

// --- Comptes -------------------------------------------------------------------------

type Compte = {
  identifiant: string
  motDePasse: string
  doitChanger: boolean
  role: RolePersonnel
  idAgent: string | null
  nom: string
}

const agents: Agent[] = [
  {
    idAgent: 'agent-cocody',
    nomAgent: 'Ibrahim Koné',
    identifiantAgent: 'agent.cocody',
    compteActif: true,
    poste: posteDe('cocody'),
  },
  {
    idAgent: 'agent-plateau',
    nomAgent: 'Aminata Traoré',
    identifiantAgent: 'agent.nouveau',
    compteActif: true,
    poste: posteDe('plateau'),
  },
  {
    idAgent: 'agent-marcory',
    nomAgent: 'Serge Yao',
    identifiantAgent: 'agent.marcory',
    compteActif: true,
    poste: posteDe('marcory'),
  },
  {
    idAgent: 'agent-abobo',
    nomAgent: 'Fatou Coulibaly',
    identifiantAgent: 'agent.abobo',
    compteActif: false,
    poste: posteDe('abobo'),
  },
]

const comptes: Compte[] = [
  { identifiant: 'agent.cocody', motDePasse: 'agent123', doitChanger: false, role: 'AGENT', idAgent: 'agent-cocody', nom: 'Ibrahim Koné' },
  { identifiant: 'agent.nouveau', motDePasse: 'depart123', doitChanger: true, role: 'AGENT', idAgent: 'agent-plateau', nom: 'Aminata Traoré' },
  { identifiant: 'agent.marcory', motDePasse: 'agent123', doitChanger: false, role: 'AGENT', idAgent: 'agent-marcory', nom: 'Serge Yao' },
  { identifiant: 'agent.abobo', motDePasse: 'agent123', doitChanger: false, role: 'AGENT', idAgent: 'agent-abobo', nom: 'Fatou Coulibaly' },
  { identifiant: 'admin', motDePasse: 'admin123', doitChanger: false, role: 'ADMIN', idAgent: null, nom: 'Administrateur AYELA' },
]

function jetonDe(compte: Compte): string {
  return compte.idAgent ? `jeton-demo-agent-${compte.idAgent}` : 'jeton-demo-admin'
}

function sessionDe(compte: Compte): SessionPersonnel {
  const agent = agents.find((a) => a.idAgent === compte.idAgent)
  return {
    jeton: jetonDe(compte),
    role: compte.role,
    nom: compte.nom,
    poste: agent ? { ...agent.poste } : null,
    doitChangerMotDePasse: compte.doitChanger,
  }
}

function compteCourant(): Compte {
  const jeton = jetonActuel()
  const trouve = comptes.find((c) => jetonDe(c) === jeton)
  if (!trouve) throw new ErreurApi(401, 'Session expirée.')
  return trouve
}

function agentCourant(): Agent {
  const compte = compteCourant()
  const agent = agents.find((a) => a.idAgent === compte.idAgent)
  if (!agent) throw new ErreurApi(403, 'Accès réservé aux agents de poste.')
  return agent
}

function exigerAdmin() {
  if (compteCourant().role !== 'ADMIN') throw new ErreurApi(403, "Accès réservé à l'administrateur.")
}

export async function connecterPersonnelDemo(
  identifiant: string,
  motDePasse: string,
): Promise<SessionPersonnel> {
  await pause(500)
  const compte = comptes.find((c) => c.identifiant === identifiant.trim().toLowerCase())
  if (!compte || compte.motDePasse !== motDePasse) {
    throw new ErreurApi(401, 'Identifiant ou mot de passe incorrect.')
  }
  const agent = agents.find((a) => a.idAgent === compte.idAgent)
  if (agent && !agent.compteActif) {
    throw new ErreurApi(403, "Ce compte est désactivé. Contactez l'administrateur.")
  }
  return sessionDe(compte)
}

export async function changerMotDePasseDemo(
  ancienMotDePasse: string,
  nouveauMotDePasse: string,
): Promise<void> {
  await pause(500)
  const compte = compteCourant()
  if (compte.motDePasse !== ancienMotDePasse) {
    throw new ErreurApi(401, 'Le mot de passe actuel est incorrect.')
  }
  compte.motDePasse = nouveauMotDePasse
  compte.doitChanger = false
}

// --- Objets trouvés (agent) -----------------------------------------------------------

const objets: Objet[] = [
  {
    idObjet: 'obj-telephone',
    typeObjetTrouve: 'Téléphone',
    descriptionObjet: 'Samsung Galaxy noir, écran fêlé dans un coin.',
    dateDecouverte: ilYaJours(2),
    communeDecouverte: 'Cocody',
    signesDistinctifs: 'Autocollant bleu au dos, coque transparente.',
    photoUrl: null,
    statutObjet: 'EN_STOCK',
    idPoste: 'cocody',
    idAgent: 'agent-cocody',
  },
  {
    idObjet: 'obj-cni',
    typeObjetTrouve: "Carte nationale d'identité",
    descriptionObjet: 'Pochette bleue contenant une carte.',
    dateDecouverte: ilYaJours(5),
    communeDecouverte: 'Cocody',
    nomSurDocument: 'Koffi Yao',
    photoUrl: null,
    statutObjet: 'EN_STOCK',
    idPoste: 'cocody',
    idAgent: 'agent-cocody',
  },
  {
    idObjet: 'obj-cles',
    typeObjetTrouve: 'Clés',
    descriptionObjet: 'Trousseau de trois clés avec un porte-clés rouge.',
    dateDecouverte: ilYaJours(12),
    communeDecouverte: 'Riviera',
    photoUrl: null,
    statutObjet: 'REMIS',
    idPoste: 'cocody',
    idAgent: 'agent-cocody',
  },
  {
    idObjet: 'obj-sac',
    typeObjetTrouve: 'Sac ou portefeuille',
    descriptionObjet: 'Sac à dos noir avec un cahier.',
    dateDecouverte: ilYaJours(3),
    communeDecouverte: 'Plateau',
    photoUrl: null,
    statutObjet: 'EN_STOCK',
    idPoste: 'plateau',
    idAgent: 'agent-plateau',
  },
]

function objetsDuPoste(agent: Agent): Objet[] {
  return objets.filter((o) => o.idPoste === agent.poste.idPoste)
}

export async function listerObjetsDemo(statut?: StatutObjet): Promise<Objet[]> {
  await pause(300)
  const agent = agentCourant()
  return objetsDuPoste(agent)
    .filter((o) => !statut || o.statutObjet === statut)
    .sort((a, b) => b.dateDecouverte.localeCompare(a.dateDecouverte))
    .map((o) => ({ ...o }))
}

export async function lireObjetDemo(idObjet: string): Promise<Objet> {
  await pause(200)
  const trouve = objetsDuPoste(agentCourant()).find((o) => o.idObjet === idObjet)
  if (!trouve) throw new ErreurApi(404, 'Objet introuvable.')
  return { ...trouve }
}

function champsObjet(demande: ObjetDemande) {
  return {
    typeObjetTrouve: demande.typeObjetTrouve,
    descriptionObjet: demande.descriptionObjet,
    dateDecouverte: demande.dateDecouverte,
    communeDecouverte: demande.communeDecouverte,
    signesDistinctifs: demande.signesDistinctifs || undefined,
    nomSurDocument: demande.nomSurDocument || undefined,
  }
}

export async function creerObjetDemo(demande: ObjetDemande): Promise<Objet> {
  await pause(600)
  const agent = agentCourant()
  const nouveau: Objet = {
    ...champsObjet(demande),
    idObjet: `obj-${Date.now()}`,
    photoUrl: demande.photo ? URL.createObjectURL(demande.photo) : null,
    statutObjet: 'EN_STOCK',
    idPoste: agent.poste.idPoste,
    idAgent: agent.idAgent,
  }
  objets.unshift(nouveau)
  return { ...nouveau }
}

export async function modifierObjetDemo(idObjet: string, demande: ObjetDemande): Promise<Objet> {
  await pause(500)
  const trouve = objetsDuPoste(agentCourant()).find((o) => o.idObjet === idObjet)
  if (!trouve) throw new ErreurApi(404, 'Objet introuvable.')
  if (trouve.statutObjet === 'REMIS') {
    throw new ErreurApi(409, 'Cet objet a déjà été remis : il ne peut plus être modifié.')
  }
  Object.assign(trouve, champsObjet(demande))
  if (demande.photo) trouve.photoUrl = URL.createObjectURL(demande.photo)
  return { ...trouve }
}

// --- Remise (agent) ------------------------------------------------------------------

let declarationsAgent: DeclarationAgent[] = [
  { idDeclaration: 'da-1', typeObjetPerdu: 'Téléphone', descriptionPerte: 'Samsung noir oublié dans un taxi à Cocody.', nomCitoyen: 'Kouassi', prenomCitoyen: 'Awa' },
  { idDeclaration: 'da-2', typeObjetPerdu: "Carte nationale d'identité", descriptionPerte: 'Pochette bleue.', nomCitoyen: 'Yao', prenomCitoyen: 'Koffi' },
  { idDeclaration: 'da-3', typeObjetPerdu: 'Sac ou portefeuille', descriptionPerte: 'Sac à dos noir avec un cahier et une trousse.', nomCitoyen: 'Diabaté', prenomCitoyen: 'Marie' },
  { idDeclaration: 'da-4', typeObjetPerdu: 'Clés', descriptionPerte: 'Trousseau avec un porte-clés rouge.', nomCitoyen: 'Touré', prenomCitoyen: 'Ibrahim' },
]

export async function listerDeclarationsAgentDemo(): Promise<DeclarationAgent[]> {
  await pause(300)
  agentCourant()
  return declarationsAgent.map((d) => ({ ...d }))
}

export async function remettreObjetDemo(idObjet: string, idDeclaration: string): Promise<Remise> {
  await pause(600)
  const objet = objetsDuPoste(agentCourant()).find((o) => o.idObjet === idObjet)
  if (!objet) throw new ErreurApi(404, 'Objet introuvable.')
  const declaration = declarationsAgent.find((d) => d.idDeclaration === idDeclaration)
  if (objet.statutObjet === 'REMIS' || !declaration) {
    throw new ErreurApi(409, 'Objet déjà remis ou déclaration déjà résolue.')
  }
  objet.statutObjet = 'REMIS'
  declarationsAgent = declarationsAgent.filter((d) => d.idDeclaration !== idDeclaration)
  return {
    idRemise: `remise-${Date.now()}`,
    dateRemise: new Date().toISOString(),
    statutRemise: 'COMPTEE',
    reponseCitoyen: 'SANS_REPONSE',
    dateReponse: null,
  }
}

// --- Administrateur ------------------------------------------------------------------

export async function listerAgentsDemo(): Promise<Agent[]> {
  await pause(300)
  exigerAdmin()
  return agents.map((a) => ({ ...a, poste: { ...a.poste } }))
}

export async function creerAgentDemo(demande: AgentDemande): Promise<Agent> {
  await pause(600)
  exigerAdmin()
  const identifiant = demande.identifiantAgent.trim().toLowerCase()
  if (comptes.some((c) => c.identifiant === identifiant)) {
    throw new ErreurApi(409, 'Cet identifiant est déjà utilisé.')
  }
  const agent: Agent = {
    idAgent: `agent-${Date.now()}`,
    nomAgent: demande.nomAgent,
    identifiantAgent: identifiant,
    compteActif: true,
    poste: posteDe(demande.idPoste),
  }
  agents.push(agent)
  comptes.push({
    identifiant,
    motDePasse: demande.motDePasseProvisoire,
    doitChanger: true,
    role: 'AGENT',
    idAgent: agent.idAgent,
    nom: agent.nomAgent,
  })
  return { ...agent }
}

export async function changerStatutAgentDemo(idAgent: string, compteActif: boolean): Promise<Agent> {
  await pause(400)
  exigerAdmin()
  const agent = agents.find((a) => a.idAgent === idAgent)
  if (!agent) throw new ErreurApi(404, 'Agent introuvable.')
  agent.compteActif = compteActif
  return { ...agent }
}

export async function reinitialiserMotDePasseDemo(
  idAgent: string,
  motDePasseProvisoire: string,
): Promise<void> {
  await pause(500)
  exigerAdmin()
  const compte = comptes.find((c) => c.idAgent === idAgent)
  if (!compte) throw new ErreurApi(404, 'Agent introuvable.')
  compte.motDePasse = motDePasseProvisoire
  compte.doitChanger = true
}

export async function listerPostesAdminDemo(): Promise<Poste[]> {
  await pause(300)
  exigerAdmin()
  return postes
    .map((p) => ({ ...p }))
    .sort((a, b) => a.commune.localeCompare(b.commune, 'fr') || a.nomPoste.localeCompare(b.nomPoste, 'fr'))
}

export async function creerPosteDemo(demande: PosteDemande): Promise<Poste> {
  await pause(600)
  exigerAdmin()
  return ajouterPosteDemo(demande)
}

export async function listerRemisesContesteesDemo(): Promise<RemiseContestee[]> {
  await pause(300)
  exigerAdmin()
  return [
    {
      idRemise: 'rc-1',
      dateRemise: new Date(Date.now() - 26 * 3600000).toISOString(),
      statutRemise: 'CONTESTEE',
      reponseCitoyen: 'NON',
      dateReponse: new Date(Date.now() - 25.9 * 3600000).toISOString(),
      typeObjet: 'Téléphone',
      poste: 'Commissariat de Cocody',
      nomAgent: 'Ibrahim Koné',
    },
    {
      idRemise: 'rc-2',
      dateRemise: new Date(Date.now() - 6 * 24 * 3600000).toISOString(),
      statutRemise: 'CONTESTEE',
      reponseCitoyen: 'NON',
      dateReponse: new Date(Date.now() - 6 * 24 * 3600000 + 120000).toISOString(),
      typeObjet: 'Sac ou portefeuille',
      poste: 'Gendarmerie de Marcory',
      nomAgent: 'Serge Yao',
    },
  ]
}
