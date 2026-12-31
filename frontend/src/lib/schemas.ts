import { z } from 'zod'
import { aujourdhui } from './dates'
import { COMMUNE_AUTRE } from './listes'
import { estNumeroValide } from './telephone'

const messageTelephone = 'Entrez un numéro à 10 chiffres, par exemple 07 01 02 03 04.'

export const schemaTelephone = z.object({
  telephone: z.string().refine(estNumeroValide, messageTelephone),
})

export const schemaCode = z.object({
  code: z.string().regex(/^[0-9]{6}$/, 'Le code contient 6 chiffres.'),
})

export const schemaInscription = z.object({
  nomCitoyen: z
    .string()
    .trim()
    .min(1, 'Entrez votre nom.')
    .max(80, '80 caractères au maximum.'),
  prenomCitoyen: z
    .string()
    .trim()
    .min(1, 'Entrez votre prénom.')
    .max(80, '80 caractères au maximum.'),
  telephone: z.string().refine(estNumeroValide, messageTelephone),
})

export const schemaDeclaration = z
  .object({
    typeObjetPerdu: z.string().min(1, "Choisissez le type d'objet."),
    descriptionPerte: z
      .string()
      .trim()
      .min(1, 'Décrivez votre objet.')
      .max(500, '500 caractères au maximum.'),
    dateApproximative: z
      .string()
      .min(1, 'Choisissez la date.')
      .refine((date) => date <= aujourdhui(), 'La date ne peut pas être dans le futur.'),
    communeQuartier: z.string().min(1, 'Choisissez la commune ou le quartier.'),
    communeAutre: z.string().trim().max(80, '80 caractères au maximum.'),
    nomSurDocument: z.string().trim().max(80, '80 caractères au maximum.'),
  })
  .superRefine((valeurs, contexte) => {
    if (valeurs.communeQuartier === COMMUNE_AUTRE && valeurs.communeAutre.length === 0) {
      contexte.addIssue({
        code: 'custom',
        path: ['communeAutre'],
        message: 'Écrivez le nom de la commune ou du quartier.',
      })
    }
  })

// --- Personnel -----------------------------------------------------------------

export const schemaConnexionPersonnel = z.object({
  identifiant: z.string().trim().min(1, 'Entrez votre identifiant.'),
  motDePasse: z.string().min(1, 'Entrez votre mot de passe.'),
})

const regleMotDePasse = z
  .string()
  .min(8, '8 caractères au minimum.')
  .max(64, '64 caractères au maximum.')

export const schemaChangementMotDePasse = z
  .object({
    ancienMotDePasse: z.string().min(1, 'Entrez votre mot de passe actuel.'),
    nouveauMotDePasse: regleMotDePasse,
    confirmation: z.string().min(1, 'Confirmez le nouveau mot de passe.'),
  })
  .superRefine((valeurs, contexte) => {
    if (valeurs.confirmation && valeurs.confirmation !== valeurs.nouveauMotDePasse) {
      contexte.addIssue({
        code: 'custom',
        path: ['confirmation'],
        message: 'Les deux mots de passe ne sont pas identiques.',
      })
    }
    if (valeurs.nouveauMotDePasse && valeurs.nouveauMotDePasse === valeurs.ancienMotDePasse) {
      contexte.addIssue({
        code: 'custom',
        path: ['nouveauMotDePasse'],
        message: "Le nouveau mot de passe doit être différent de l'ancien.",
      })
    }
  })

export const schemaObjet = z
  .object({
    typeObjetTrouve: z.string().min(1, "Choisissez le type d'objet."),
    descriptionObjet: z
      .string()
      .trim()
      .min(1, "Décrivez l'objet.")
      .max(500, '500 caractères au maximum.'),
    dateDecouverte: z
      .string()
      .min(1, 'Choisissez la date.')
      .refine((date) => date <= aujourdhui(), 'La date ne peut pas être dans le futur.'),
    communeDecouverte: z.string().min(1, 'Choisissez la commune ou le quartier.'),
    communeAutre: z.string().trim().max(80, '80 caractères au maximum.'),
    signesDistinctifs: z.string().trim().max(500, '500 caractères au maximum.'),
    nomSurDocument: z.string().trim().max(80, '80 caractères au maximum.'),
  })
  .superRefine((valeurs, contexte) => {
    if (valeurs.communeDecouverte === COMMUNE_AUTRE && valeurs.communeAutre.length === 0) {
      contexte.addIssue({
        code: 'custom',
        path: ['communeAutre'],
        message: 'Écrivez le nom de la commune ou du quartier.',
      })
    }
  })

export const schemaAgent = z.object({
  nomAgent: z.string().trim().min(1, "Entrez le nom de l'agent.").max(80, '80 caractères au maximum.'),
  identifiantAgent: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9._-]{3,40}$/, '3 à 40 caractères : lettres, chiffres, point, tiret.'),
  motDePasseProvisoire: regleMotDePasse,
  idPoste: z.string().min(1, 'Choisissez le poste.'),
})

export const schemaReinitialisation = z.object({
  motDePasseProvisoire: regleMotDePasse,
})

// La Côte d'Ivoire se situe environ entre 4,3 et 10,8 de latitude et entre -8,7 et -2,4 de longitude.
// Cela attrape surtout les oublis de signe « - » devant la longitude.
function nombreDans(texte: string, min: number, max: number): boolean {
  const nombre = Number(texte.trim().replace(',', '.'))
  return texte.trim() !== '' && Number.isFinite(nombre) && nombre >= min && nombre <= max
}

export const schemaPoste = z
  .object({
    nomPoste: z.string().trim().min(1, 'Entrez le nom du poste.').max(120, '120 caractères au maximum.'),
    typePoste: z.string().min(1, 'Choisissez le type de poste.'),
    commune: z.string().min(1, 'Choisissez la commune.'),
    communeAutre: z.string().trim().max(80, '80 caractères au maximum.'),
    latitude: z
      .string()
      .refine((v) => nombreDans(v, 4.3, 10.8), 'Latitude entre 4,3 et 10,8 (Côte d’Ivoire).'),
    longitude: z
      .string()
      .refine((v) => nombreDans(v, -8.7, -2.4), 'Longitude entre -8,7 et -2,4 (Côte d’Ivoire).'),
  })
  .superRefine((valeurs, contexte) => {
    if (valeurs.commune === COMMUNE_AUTRE && valeurs.communeAutre.length === 0) {
      contexte.addIssue({
        code: 'custom',
        path: ['communeAutre'],
        message: 'Écrivez le nom de la commune.',
      })
    }
  })

export type ChampConnexionPersonnel = z.infer<typeof schemaConnexionPersonnel>
export type ChampChangementMotDePasse = z.infer<typeof schemaChangementMotDePasse>
export type ChampObjet = z.infer<typeof schemaObjet>
export type ChampAgent = z.infer<typeof schemaAgent>
export type ChampReinitialisation = z.infer<typeof schemaReinitialisation>
export type ChampPoste = z.infer<typeof schemaPoste>

export type ChampTelephone = z.infer<typeof schemaTelephone>
export type ChampCode = z.infer<typeof schemaCode>
export type ChampInscription = z.infer<typeof schemaInscription>
export type ChampDeclaration = z.infer<typeof schemaDeclaration>
