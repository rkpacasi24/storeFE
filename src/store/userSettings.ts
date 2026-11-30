import { create, type StateCreator, type StoreApi, type UseBoundStore } from 'zustand'
import { persist, devtools } from 'zustand/middleware'

export type ThemeMode = 'light' | 'dark'

export const DEFAULT_THEME: ThemeMode = 'light'

export interface UserSettingsState {
  theme: ThemeMode
  setTheme: (theme: ThemeMode) => void
  toggleTheme: () => void
}

type PersistedUserSettings = Pick<UserSettingsState, 'theme'>

type UserSettingsStore = UseBoundStore<StoreApi<UserSettingsState>>

const STORAGE_PREFIX = 'userSettings'

const storageKey = (userId: string) => `${STORAGE_PREFIX}${userId}`

const initializer: StateCreator<UserSettingsState> = (set) => ({
  theme: DEFAULT_THEME,
  setTheme: (theme) => set({ theme }),
  toggleTheme: () => set((state) => ({ theme: state.theme === 'light' ? 'dark' : 'light' })),
})

/** One persisted store per user, so each person on a shared machine keeps their own theme. */
const createPersistedStore = (userId: string): UserSettingsStore =>
  create<UserSettingsState>()(
    devtools(
      persist(initializer, {
        name: storageKey(userId),
        partialize: (state): PersistedUserSettings => ({ theme: state.theme }),
      }),
      { name: storageKey(userId) }
    )
  )

const createAnonymousStore = (): UserSettingsStore =>
  create<UserSettingsState>()(devtools(initializer, { name: `${STORAGE_PREFIX}:anonymous` }))

const storeCache = new Map<string, UserSettingsStore>()
let anonymousStore: UserSettingsStore | null = null

export const getUserSettingsStore = (userId: string): UserSettingsStore => {
  if (!userId) {
    if (!anonymousStore) anonymousStore = createAnonymousStore()
    return anonymousStore
  }
  let store = storeCache.get(userId)
  if (!store) {
    store = createPersistedStore(userId)
    storeCache.set(userId, store)
  }
  return store
}
