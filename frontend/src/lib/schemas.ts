import { z } from 'zod'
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

export type ChampTelephone = z.infer<typeof schemaTelephone>
export type ChampCode = z.infer<typeof schemaCode>
export type ChampInscription = z.infer<typeof schemaInscription>