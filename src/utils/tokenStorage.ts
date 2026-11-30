import { jwtDecode } from 'jwt-decode'

const TOKEN_KEY = 'token'

interface TokenPayload {
  exp: number
}

/**
 * Owns the token: where it is kept and what it says.
 *
 * Imports nothing from the app, so every layer — the axios instance, the store,
 * the services — may depend on it without inverting the dependency graph. That
 * is what keeps `api.ts` from having to reach up into a service just to read a
 * header value, which is how an import cycle gets born.
 */
export const tokenStorage = {
  setToken(token: string) {
    localStorage.setItem(TOKEN_KEY, token)
  },

  getToken() {
    return localStorage.getItem(TOKEN_KEY)
  },

  removeToken() {
    localStorage.removeItem(TOKEN_KEY)
  },

  decodeToken(): TokenPayload | null {
    const token = this.getToken()
    if (!token) return null
    try {
      return jwtDecode<TokenPayload>(token)
    } catch {
      console.error('tokenStorage: Invalid token format')
      return null
    }
  },

  isTokenExpired() {
    const decoded = this.decodeToken()
    /* A payload with no usable `exp` counts as expired. Left alone,
       `undefined * 1000` is NaN and `Date.now() >= NaN` is false, which would
       grant a token with no expiry an unlimited life — and the request
       interceptor would keep attaching it. */
    if (!decoded || !Number.isFinite(decoded.exp)) return true
    return Date.now() >= decoded.exp * 1000
  },
}
