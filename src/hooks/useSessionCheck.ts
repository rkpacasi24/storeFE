import { useEffect } from 'react'
import { useAuthStore } from '../store/auth'

/**
 * Safety net for the expiration timer.
 *
 * A setTimeout is not reliable across a suspended tab or a sleeping machine:
 * it can fire late and leave a dead session on screen. Re-checking the token
 * when the tab comes back to the front covers exactly that window — and only
 * then, so nothing polls while the user is working.
 */
export const useSessionCheck = () => {
  const logged = useAuthStore((state) => state.logged)
  const syncSession = useAuthStore((state) => state.syncSession)

  useEffect(() => {
    if (!logged) return

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') syncSession()
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange)
  }, [logged, syncSession])
}
