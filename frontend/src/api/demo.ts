// Fausses données utilisées tant que MODE_DEMO est à true (voir config.ts).
// Elles suivent exactement les formes du contrat. Elles restent en mémoire :
// une déclaration créée en démonstration disparaît quand on recharge la page.
import { hier, versIso } from '../lib/dates'
import { ErreurApi, pause } from './http'
import type {
  Citoyen,
  Coordonnees,
  Declaration,
  DeclarationDemande,
  Itineraire,
  Notification,
  Poste,
  PosteCorrespondant,
  Remise,
  ReponseCitoyen,
  Statistiques,
} from './types'

export const postes: Poste[] = [
  poste('cocody', 'Commissariat de Cocody', 'COMMISSARIAT', 'Cocody', 5.36, -3.98),
  poste('plateau', 'Commissariat du Plateau', 'COMMISSARIAT', 'Plateau', 5.3235, -4.019),
  poste('adjame', "Commissariat d'Adjamé", 'COMMISSARIAT', 'Adjamé', 5.364, -4.031),
  poste('marcory', 'Gendarmerie de Marcory', 'GENDARMERIE', 'Marcory', 5.303, -3.993),
  poste('treichville', 'Commissariat de Treichville', 'COMMISSARIAT', 'Treichville', 5.295, -4.005),
  poste('yopougon', 'Gendarmerie de Yopougon', 'GENDARMERIE', 'Yopougon', 5.34, -4.09),
  poste('abobo', "Commissariat d'Abobo", 'COMMISSARIAT', 'Abobo', 5.42, -4.02),
]

function poste(
  idPoste: string,
  nomPoste: string,
  typePoste: Poste['typePoste'],
  commune: string,
  latitude: number,
  longitude: number,
): Poste {
  return { idPoste, nomPoste, typePoste, commune, position: { latitude, longitude } }
}

// Ajoute un poste (utilisé par l'écran administrateur en démonstration)
export function ajouterPosteDemo(demande: {
  nomPoste: string
  typePoste: Poste['typePoste']
  commune: string
  position: Coordonnees
}): Poste {
  const nouveau: Poste = { idPoste: `poste-${Date.now()}`, ...demande }
  postes.push(nouveau)
  return { ...nouveau }
}

function sansAccent(texte: string): string {
  return texte
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

// Distance à vol d'oiseau entre deux points, en km
function distance(a: Coordonnees, b: Coordonnees): number {
  const rad = (x: number) => (x * Math.PI) / 180
  const dLat = rad(b.latitude - a.latitude)
  const dLng = rad(b.longitude - a.longitude)
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) * Math.sin(dLng / 2) ** 2
  return 2 * 6371 * Math.asin(Math.sqrt(h))
}

function routeVers(depuis: Coordonnees, vers: Poste): { distanceKm: number; dureeMinutes: number } {
  const distanceKm = Math.round(distance(depuis, vers.position) * 1.25 * 10) / 10
  return { distanceKm, dureeMinutes: Math.max(1, Math.round(distanceKm * 3.5)) }
}

export async function listerPostesDemo(options: {
  position?: Coordonnees | null
  q?: string
  limite: number
}): Promise<Poste[]> {
  await pause(300)
  const { position, q, limite } = options
  let liste: Poste[] = postes.map((p) => ({ ...p }))

  if (position) {
    liste = liste
      .map((p) => ({ ...p, ...routeVers(position, p) }))
      .sort((a, b) => (a.distanceKm ?? 0) - (b.distanceKm ?? 0))
  } else {
    liste.sort(
      (a, b) => a.commune.localeCompare(b.commune, 'fr') || a.nomPoste.localeCompare(b.nomPoste, 'fr'),
    )
  }

  const recherche = sansAccent((q ?? '').trim())
  if (recherche) {
    liste = liste.filter((p) => sansAccent(`${p.nomPoste} ${p.commune}`).includes(recherche))
  }
  return position ? liste.slice(0, limite) : liste
}

export async function lirePosteDemo(idPoste: string): Promise<Poste> {
  await pause(200)
  const trouve = postes.find((p) => p.idPoste === idPoste)
  if (!trouve) throw new ErreurApi(404, 'Poste introuvable.')
  return { ...trouve }
}

export async function lireItineraireDemo(
  idPoste: string,
  depuis: Coordonnees,
): Promise<Itineraire> {
  await pause(300)
  const trouve = postes.find((p) => p.idPoste === idPoste)
  if (!trouve) throw new ErreurApi(404, 'Poste introuvable.')
  const { latitude: la, longitude: lo } = trouve.position
  return {
    ...routeVers(depuis, trouve),
    trace: [
      [depuis.latitude, depuis.longitude],
      [depuis.latitude, lo],
      [la, lo],
    ],
  }
}

export async function lireStatistiquesDemo(): Promise<Statistiques> {
  await pause(300)
  return {
    objetsRetrouves: 128,
    postesPartenaires: 14,
    delais: [
      { tranche: 'Moins de 48 heures', nombre: 46 },
      { tranche: '2 à 7 jours', nombre: 38 },
      { tranche: '1 à 4 semaines', nombre: 31 },
      { tranche: "Plus d'un mois", nombre: 13 },
    ],
  }
}

function ilYaJours(jours: number): string {
  const date = new Date()
  date.setDate(date.getDate() - jours)
  return versIso(date)
}

const declarations: Declaration[] = [
  {
    idDeclaration: 'decl-sac',
    typeObjetPerdu: 'Sac ou portefeuille',
    descriptionPerte: 'Sac à dos noir avec un cahier et une trousse.',
    dateApproximative: ilYaJours(4),
    communeQuartier: 'Cocody',
    statutDeclaration: 'EN_RECHERCHE',
    aDesCorrespondances: true,
  },
  {
    idDeclaration: 'decl-carte',
    typeObjetPerdu: "Carte nationale d'identité",
    descriptionPerte: 'Pochette bleue.',
    dateApproximative: ilYaJours(10),
    communeQuartier: 'Plateau',
    statutDeclaration: 'RESOLUE',
    aDesCorrespondances: false,
  },
]

// Postes qui détiennent un objet ressemblant, par déclaration : [idPoste, nombre d'objets]
const correspondances: Record<string, [string, number][]> = {
  'decl-sac': [
    ['cocody', 1],
    ['plateau', 1],
  ],
}

// En démonstration, toute déclaration « trouve » deux postes, sauf le type « Autre »
// (pour pouvoir montrer aussi l'écran sans correspondance)
const TYPES_SANS_CORRESPONDANCE = ['Autre']

export async function listerDeclarationsDemo(): Promise<Declaration[]> {
  await pause(300)
  return declarations.map((d) => ({ ...d }))
}

export async function creerDeclarationDemo(demande: DeclarationDemande): Promise<Declaration> {
  await pause(600)
  const idDeclaration = `decl-${Date.now()}`
  const trouve = !TYPES_SANS_CORRESPONDANCE.includes(demande.typeObjetPerdu)
  if (trouve) {
    correspondances[idDeclaration] = [
      ['adjame', 1],
      ['marcory', 2],
    ]
  }
  const nouvelle: Declaration = {
    ...demande,
    idDeclaration,
    statutDeclaration: 'EN_RECHERCHE',
    aDesCorrespondances: trouve,
  }
  declarations.unshift(nouvelle)
  return { ...nouvelle }
}

export async function retirerDeclarationDemo(idDeclaration: string): Promise<Declaration> {
  await pause(400)
  const trouvee = declarations.find((d) => d.idDeclaration === idDeclaration)
  if (!trouvee) throw new ErreurApi(404, 'Déclaration introuvable.')
  if (trouvee.statutDeclaration !== 'EN_RECHERCHE') {
    throw new ErreurApi(409, 'Cette déclaration ne peut plus être retirée.')
  }
  trouvee.statutDeclaration = 'RETIREE'
  trouvee.aDesCorrespondances = false
  return { ...trouvee }
}

export async function listerCorrespondantsDemo(
  idDeclaration: string,
  position?: Coordonnees | null,
): Promise<PosteCorrespondant[]> {
  await pause(300)
  const liste: PosteCorrespondant[] = (correspondances[idDeclaration] ?? []).flatMap(
    ([idPoste, nombreObjets]) => {
      const trouve = postes.find((p) => p.idPoste === idPoste)
      if (!trouve) return []
      const poste: Poste = position ? { ...trouve, ...routeVers(position, trouve) } : { ...trouve }
      return [{ poste, nombreObjets }]
    },
  )
  if (position) liste.sort((a, b) => (a.poste.distanceKm ?? 0) - (b.poste.distanceKm ?? 0))
  return liste
}

function ilYaMinutes(minutes: number): string {
  return new Date(Date.now() - minutes * 60000).toISOString()
}

const notifications: Notification[] = [
  {
    idNotification: 'notif-remise',
    typeNotification: 'REMISE',
    message: 'Avez-vous bien récupéré votre objet ? Répondez Oui ou Non.',
    dateEnvoi: ilYaMinutes(2),
    idDeclaration: 'decl-carte',
    idRemise: 'remise-demo',
    lue: false,
  },
  {
    idNotification: 'notif-concordance',
    typeNotification: 'CONCORDANCE',
    message: 'Des objets ressemblent à votre déclaration. Consultez les postes qui les détiennent.',
    dateEnvoi: new Date(`${hier()}T15:00:00`).toISOString(),
    idDeclaration: 'decl-sac',
    idRemise: null,
    lue: false,
  },
]

export async function listerNotificationsDemo(): Promise<Notification[]> {
  await pause(300)
  return notifications.map((n) => ({ ...n }))
}

export async function marquerNotificationLueDemo(idNotification: string): Promise<void> {
  await pause(100)
  const trouvee = notifications.find((n) => n.idNotification === idNotification)
  if (trouvee) trouvee.lue = true
}

export async function repondreRemiseDemo(
  idRemise: string,
  reponse: ReponseCitoyen,
): Promise<Remise> {
  await pause(400)
  return {
    idRemise,
    dateRemise: ilYaMinutes(2),
    statutRemise: reponse === 'NON' ? 'CONTESTEE' : 'COMPTEE',
    reponseCitoyen: reponse,
    dateReponse: new Date().toISOString(),
  }
}

let photoDemo: string | null = null

export async function lireProfilDemo(base: Citoyen): Promise<Citoyen> {
  await pause(200)
  return { ...base, photoUrl: photoDemo ?? base.photoUrl }
}

export async function changerPhotoDemo(fichier: File): Promise<void> {
  await pause(400)
  if (photoDemo) URL.revokeObjectURL(photoDemo)
  photoDemo = URL.createObjectURL(fichier)
}
