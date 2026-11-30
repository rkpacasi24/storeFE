import type { TFunction } from 'i18next'

/**
 * Translated name of a role. The backend code (ADMIN, SELLER...) is an internal
 * identifier, so it is only the fallback for a role without a translation.
 */
export const getRoleLabel = (t: TFunction, role?: string | null): string => {
  if (!role) return ''
  return t(`roleNames.${role}`, { defaultValue: role })
}
