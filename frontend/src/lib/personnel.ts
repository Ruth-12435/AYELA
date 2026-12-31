import type { RolePersonnel } from '../api/types'

export const MOT_DE_PASSE_PERSONNEL = '/personnel/mot-de-passe'

// Premier écran de chaque rôle
export function accueilPersonnel(role: RolePersonnel): string {
  return role === 'ADMIN' ? '/admin/agents' : '/agent'
}
