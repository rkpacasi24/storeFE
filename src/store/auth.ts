import { create } from 'zustand'
import { persist, devtools } from 'zustand/middleware'
import type { User } from '../models/user'
import type { Company } from '../models/company'
import { tokenStorage } from '../utils/tokenStorage'

interface State {
  user: User
  company: Company
  logged: boolean
  logoutTimer?: ReturnType<typeof setTimeout>
  login: (user: User, company: Company, token: string, expiresAt: string) => User
  logout: () => Promise<void>
  syncSession: () => void
}

const initialUser: User = {
  id: '',
  role: '',
}

const initialCompany: Company = {
  id: '',
  name: '',
}

/** setTimeout truncates its delay to a signed 32-bit integer: anything above
 *  ~24.8 days overflows and fires straight away, logging the user out the
 *  moment they sign in. Long waits are covered in chunks of this size. */
const MAX_TIMEOUT_MS = 2_147_483_647

/** Instant the stored token dies, from its `exp` claim. The token is the only
 *  thing that survives a reload, so it is also the only source for its own
 *  expiration — nothing extra needs to be persisted. Zero when there is no
 *  readable token. */
const tokenDeadline = (): number => {
  const decoded = tokenStorage.decodeToken()
  return decoded ? decoded.exp * 1000 : 0
}

/** Schedules logout() for an absolute instant (epoch ms) rather than a
 *  duration. Re-arms in chunks while more time is left than one setTimeout can
 *  hold, and re-reads the clock on every chunk: a timer delayed by a suspended
 *  tab then ends in logout instead of in a session outliving its own token.
 *
 *  Returns undefined when nothing is left to schedule — no token, unreadable
 *  date or already expired — so the caller closes the session instead. */
const scheduleLogoutAt = (deadlineMs: number): ReturnType<typeof setTimeout> | undefined => {
  if (!Number.isFinite(deadlineMs) || deadlineMs <= Date.now()) return undefined

  return setTimeout(
    () => {
      if (Date.now() >= deadlineMs) {
        useAuthStore.getState().logout()
        return
      }
      useAuthStore.setState({ logoutTimer: scheduleLogoutAt(deadlineMs) }, false, 'AUTH_TIMER_REARM')
    },
    Math.min(deadlineMs - Date.now(), MAX_TIMEOUT_MS)
  )
}

export const useAuthStore = create<State>()(
  devtools(
    persist(
      (set, get) => ({
        user: initialUser,
        company: initialCompany,
        logged: !tokenStorage.isTokenExpired(),
        logoutTimer: undefined,
        login: (user: User, company: Company, token: string, expiresAt: string): User => {
          /* A previous timer may still be armed — the session restored on boot,
             or a re-login without an explicit logout. Left alone it would fire
             at the old expiration and close a session that is perfectly valid. */
          clearTimeout(get().logoutTimer)
          tokenStorage.setToken(token)
          set(
            {
              user,
              company,
              logged: true,
              /* The API date is authoritative; the token's own claim covers the
                 case where it comes back unusable. */
              logoutTimer: scheduleLogoutAt(new Date(expiresAt).getTime() || tokenDeadline()),
            },
            false,
            'AUTH_LOGIN'
          )
          return user
        },
        /** Reconciles the store with the token actually in storage: the token is
         *  the only thing that survives a reload, so it decides whether the
         *  persisted session is still valid. Goes through `set` instead of
         *  mutating the state object, so subscribers are notified even if the
         *  storage behind `persist` ever becomes asynchronous. */
        syncSession: () => {
          clearTimeout(get().logoutTimer)

          const logoutTimer = scheduleLogoutAt(tokenDeadline())

          /* No timer means no live token behind the persisted session: missing,
             unreadable or already expired. All three end the same way. */
          if (!logoutTimer) {
            tokenStorage.removeToken()
            set(
              { user: initialUser, company: initialCompany, logged: false, logoutTimer: undefined },
              false,
              'AUTH_SESSION_INVALID'
            )
            return
          }

          set({ logged: true, logoutTimer }, false, 'AUTH_SESSION_RESTORED')
        },
        logout: async () => {
          clearTimeout(get().logoutTimer)
          tokenStorage.removeToken()
          set(
            { user: initialUser, company: initialCompany, logged: false, logoutTimer: undefined },
            false,
            'AUTH_LOGOUT'
          )
        },
      }),
      {
        name: 'auth',
        partialize: (state) => ({
          user: state.user,
          company: state.company,
        }),
        /** Boot consistency: whatever the persisted state claims, the session is
         *  only valid if the token backs it. `useAuthStore` is still in its
         *  temporal dead zone here — hydration runs inside create() for a
         *  synchronous storage — so the reconciliation goes through the state
         *  object, never through the store binding. */
        onRehydrateStorage: () => (state) => {
          state?.syncSession()
        },
      }
    )
  )
)
