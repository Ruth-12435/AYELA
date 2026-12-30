import { z } from 'zod'
import { estNumeroValide } from './telephone'

export const schemaTelephone = z.object({
  telephone: z
    .string()
    .refine(estNumeroValide, 'Entrez un numéro à 10 chiffres, par exemple 07 01 02 03 04.'),
})

export const schemaCode = z.object({
  code: z.string().regex(/^[0-9]{6}$/, 'Le code contient 6 chiffres.'),
})

export type ChampTelephone = z.infer<typeof schemaTelephone>
export type ChampCode = z.infer<typeof schemaCode>