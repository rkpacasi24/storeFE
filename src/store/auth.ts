import { create } from 'zustand'
import { persist, devtools } from 'zustand/middleware'
import type { User } from '../models/user'
import { authService } from '../services/auth.service'

interface State {
  user: User
  logged: boolean
  login: (user: User, token: string) => User
  logout: () => Promise<void>
}

const initialState: User = {
  id: '',
  role: '',
}

export const useAuthStore = create<State>()(
  devtools(
    persist(
      (set) => ({
        user: initialState,
        logged: !authService.isTokenExpired(),
        login: (user: User, token: string): User => {
          authService.setToken(token)
          set({ user, logged: true }, false, 'AUTH_LOGIN')
          return user
        },
        logout: async () => {
          authService.removeToken()
          set({ user: initialState, logged: false }, false, 'AUTH_LOGOUT')
        },
      }),
      {
        name: 'auth',
        partialize: (state) => ({
          user: state.user,
        }),
      }
    )
  )
)
