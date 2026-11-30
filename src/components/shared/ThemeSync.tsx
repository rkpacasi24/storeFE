import { useEffect } from 'react'
import { useUserTheme } from '../../hooks/useUserTheme'

/** Mirrors the user's theme onto <html class="dark">, which the design tokens key off. */
export default function ThemeSync() {
  const { theme } = useUserTheme()

  useEffect(() => {
    const root = document.documentElement
    const isDark = theme === 'dark'
    root.classList.toggle('dark', isDark)
    root.style.colorScheme = isDark ? 'dark' : 'light'
  }, [theme])

  return null
}
