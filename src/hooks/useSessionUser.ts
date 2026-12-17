import { useShallow } from 'zustand/shallow'
import { useAuthStore } from '../store/auth'
import { ROLE_ADMIN } from '../constants/roles'

/** Id (as a number, like the API's) and role of the session user. */
export const useSessionUser = () => {
  const [id, role] = useAuthStore(useShallow((state) => [state.user.id, state.user.role]))
  return { id: Number(id), isAdmin: role === ROLE_ADMIN }
}
