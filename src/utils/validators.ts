const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Validates the shape of an email address. Surrounding blanks are ignored:
 *  a user pasting their address should not be rejected over them. */
export const isValidEmail = (value: string): boolean => EMAIL_PATTERN.test(value.trim())
