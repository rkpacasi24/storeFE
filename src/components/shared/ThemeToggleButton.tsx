import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined'
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined'
import { useTranslation } from 'react-i18next'
import { useUserTheme } from '../../hooks/useUserTheme'

export default function ThemeToggleButton() {
  const { t } = useTranslation()
  const { isDark, toggleTheme } = useUserTheme()
  const label = isDark ? t('theme.switchToLight') : t('theme.switchToDark')

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className="p-2 text-secondary hover:text-default hover:bg-raised rounded-full transition-colors border border-line flex items-center justify-center"
    >
      {isDark ? <LightModeOutlinedIcon fontSize="small" /> : <DarkModeOutlinedIcon fontSize="small" />}
    </button>
  )
}
