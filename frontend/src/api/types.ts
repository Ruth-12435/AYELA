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