import i18n from 'i18next'
import { toast } from 'react-toastify'

const FALLBACK_KEY = 'genericErrors.unknown'

/**
 * Resolves what handleError threw into a translation key that exists.
 *
 * handleError throws either a key (string) or an object carrying a `code`.
 * Codes live under `genericErrors.*`; anything unknown falls back to the
 * generic message, so a raw key never reaches the user.
 */
const resolveKey = (error: unknown): string => {
  if (typeof error === 'string') {
    return i18n.exists(error) ? error : FALLBACK_KEY
  }

  const code = (error as { code?: unknown } | null)?.code
  if (typeof code === 'string') {
    const key = `genericErrors.${code}`
    return i18n.exists(key) ? key : FALLBACK_KEY
  }

  return FALLBACK_KEY
}

export const showErrorMessage = (error: unknown): void => {
  toast.error(i18n.t(resolveKey(error)))
}
