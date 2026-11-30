import { tokenStorage } from '../utils/tokenStorage'
import { httpService } from './http.service'
import type { LoginRequest, LoginResponse } from '../models/auth'

/**
 * Authentication service: the login call plus the session read model over the
 * stored token.
 *
 * The token itself belongs to `tokenStorage`: this module never touches
 * localStorage, it delegates. Low-level consumers (the axios instance, the
 * store) talk to `tokenStorage` directly instead of coming through here, which
 * keeps the dependency on `httpService` from turning into a cycle.
 */
export const authService = {
  /** POST /api/auth/login — public endpoint: skipAuth keeps the raw axios
   *  error so the caller can tell a 401 (bad credentials) from the rest. */
  async login(email: string, password: string): Promise<LoginResponse> {
    const body: LoginRequest = { email, password }
    return httpService.post<LoginResponse>('/auth/login', body, undefined, false, true)
  },

  setToken(token: string) {
    tokenStorage.setToken(token)
  },

  getToken() {
    return tokenStorage.getToken()
  },

  removeToken() {
    tokenStorage.removeToken()
  },

  decodeToken() {
    return tokenStorage.decodeToken()
  },

  isTokenExpired() {
    return tokenStorage.isTokenExpired()
  },
}
