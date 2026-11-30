import { useAuthStore } from '../store/auth'
import { DEFAULT_THEME, getUserSettingsStore, type ThemeMode } from '../store/userSettings'

export const useUserTheme = () => {
  const userId = useAuthStore((state) => state.user?.id ?? '')

  const useStore = getUserSettingsStore(userId)
  const storedTheme = useStore((state) => state.theme)
  const setTheme = useStore((state) => state.setTheme)
  const toggleTheme = useStore((state) => state.toggleTheme)

  /* Without a session (login page) the default theme applies. */
  const theme = userId ? storedTheme : DEFAULT_THEME

  return {
    theme,
    isDark: theme === 'dark',
    userId,
    setTheme: (next: ThemeMode) => setTheme(next),
    toggleTheme,
  }
}
