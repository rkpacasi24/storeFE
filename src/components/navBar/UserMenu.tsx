import LockResetIcon from '@mui/icons-material/LockReset'
import LogoutIcon from '@mui/icons-material/Logout'
import { useShallow } from 'zustand/shallow'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { useAuthStore } from '../../store/auth'
import { ROUTES } from '../../constants/routes'
import { getRoleLabel } from '../../utils/roleLabel'
import UserAvatar from '../shared/UserAvatar'
import { MenuItem } from '../shared/MenuItem'

interface UserMenuProps {
  onClose: () => void
}

const UserMenu = ({ onClose }: UserMenuProps) => {
  const { t } = useTranslation()
  const [user, company, logout] = useAuthStore(useShallow((state) => [state.user, state.company, state.logout]))
  const navigate = useNavigate()

  const handleChangePassword = () => {
    onClose()
    navigate(ROUTES.CHANGE_PASSWORD)
  }

  const handleLogout = async () => {
    onClose()
    /* Awaited so the token and the timer are gone before the route changes:
       otherwise the guard could still read a live session. */
    await logout()
    navigate(ROUTES.LOGIN)
  }

  return (
    <div className="w-64 p-4 text-sm font-medium text-default">
      <div className="mb-2 flex flex-col items-center">
        <UserAvatar name={user.name} />
        <div className="mt-2 flex items-center gap-1.5">
          <span className="font-semibold text-default">{user.name}</span>
          <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_0_3px_rgba(74,222,128,0.18)]" />
        </div>
        <p className="mt-1 text-center text-sm text-secondary">{user.email}</p>
        <p className="text-center text-xs text-muted">{getRoleLabel(t, user.role)}</p>
        <p className="text-center text-sm text-secondary">{company?.name || t('menu.noCompany')}</p>
      </div>

      <hr className="my-2 border-t border-line" />
      <MenuItem icon={<LockResetIcon fontSize="small" />} label={t('menu.changePassword')} onClick={handleChangePassword} />

      <hr className="my-2 border-t border-line" />
      <MenuItem icon={<LogoutIcon fontSize="small" />} label={t('menu.logout')} onClick={handleLogout} />
    </div>
  )
}

export default UserMenu
