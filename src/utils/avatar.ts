/**
 * Uppercase initials from a full name: first letter of the first and last words.
 * Falls back to "?" when no name is available.
 */
export const getInitials = (name?: string): string => {
  const words = name?.trim().split(/\s+/).filter(Boolean) ?? []
  const first = words[0]?.[0] ?? ''
  const last = words.length > 1 ? words[words.length - 1][0] : ''
  return (first + last).toUpperCase() || '?'
}
