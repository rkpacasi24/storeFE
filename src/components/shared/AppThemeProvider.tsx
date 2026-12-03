import type { ReactNode } from 'react'
import { ThemeProvider } from '@mui/material/styles'
import { useUserTheme } from '../../hooks/useUserTheme'
import { muiThemes } from '../../constants/muiTheme'

/**
 * Gives every MUI component the theme of the user's light or dark mode, the
 * same choice ThemeSync applies to Tailwind through the `.dark` class. Portals
 * (menus, popovers, dialogs) take it too.
 */
export default function AppThemeProvider({ children }: { children: ReactNode }) {
  const { isDark } = useUserTheme()
  return <ThemeProvider theme={muiThemes[isDark ? 'dark' : 'light']}>{children}</ThemeProvider>
}
