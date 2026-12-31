// Formes des données échangées avec l'API (voir docs/ayela-openapi.yaml)

export type Citoyen = {
  idCitoyen: string
  nomCitoyen: string
  prenomCitoyen: string
  telephoneCitoyen: string
  photoUrl: string | null
}

export type Session = {
  jeton: string
  citoyen: Citoyen
}

export type Coordonnees = {
  latitude: number
  longitude: number
}

export type TypePoste = 'COMMISSARIAT' | 'GENDARMERIE'

export type Poste = {
  idPoste: string
  nomPoste: string
  typePoste: TypePoste
  commune: string
  position: Coordonnees
  distanceKm?: number | null
  dureeMinutes?: number | null
}

export type Itineraire = {
  distanceKm: number
  dureeMinutes: number
  trace: [number, number][]
}

export type StatutDeclaration = 'EN_RECHERCHE' | 'RESOLUE' | 'RETIREE'

export type DeclarationDemande = {
  typeObjetPerdu: string
  descriptionPerte: string
  dateApproximative: string
   communeQuartier: string
  // Facultatif, confidentiel : jamais montré au citoyen, sert seulement à la comparaison
  nomSurDocument?: string
}

export type Declaration = DeclarationDemande & {
  idDeclaration: string
  statutDeclaration: StatutDeclaration
  aDesCorrespondances: boolean
}

export type PosteCorrespondant = {
  poste: Poste
  nombreObjets: number
}

export type TypeNotification = 'CONCORDANCE' | 'REMISE'

export type Notification = {
  idNotification: string
  typeNotification: TypeNotification
  message: string
  dateEnvoi: string
  idDeclaration: string | null
  idRemise: string | null
  lue: boolean
}

export type ReponseCitoyen = 'OUI' | 'NON'

export type Remise = {
  idRemise: string
  dateRemise: string
  statutRemise: 'COMPTEE' | 'CONTESTEE'
  reponseCitoyen: ReponseCitoyen | 'SANS_REPONSE'
  dateReponse: string | null
}

export type Statistiques = {
  objetsRetrouves: number
  postesPartenaires: number
  delais: { tranche: string; nombre: number }[]
}
