export const PREFIXE_PAYS = '+225'

export function chiffres(saisie: string): string {
  return saisie.replace(/\D/g, '')
}

export function estNumeroValide(saisie: string): boolean {
  return /^[0-9]{10}$/.test(chiffres(saisie))
}

export function versFormatInternational(saisie: string): string {
  return PREFIXE_PAYS + chiffres(saisie)
}
