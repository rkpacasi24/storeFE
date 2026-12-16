import { ToastContainer } from 'react-toastify'
import { useUserTheme } from '../../hooks/useUserTheme'

/** Toasts follow the user's light or dark mode, the same choice ThemeSync and AppThemeProvider apply. */
export default function ThemedToastContainer() {
  const { theme } = useUserTheme()
  return <ToastContainer position="bottom-right" theme={theme} />
}
