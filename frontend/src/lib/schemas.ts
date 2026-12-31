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

export type ChampTelephone = z.infer<typeof schemaTelephone>
export type ChampCode = z.infer<typeof schemaCode>
export type ChampInscription = z.infer<typeof schemaInscription>
export type ChampDeclaration = z.infer<typeof schemaDeclaration>
