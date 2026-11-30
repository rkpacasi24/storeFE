import { jwtDecode } from 'jwt-decode'
import { tokenStorage } from '../utils/tokenStorage'

interface TokenPayload {
  exp: number
}

/**
 * Session read model over the stored token.
 *
 * Storage belongs to `tokenStorage`: this module never calls localStorage
 * itself, it delegates. That keeps a single place writing the token — the
 * contract the ticket asks for — while consumers keep one entry point that
 * also answers whether the session is still alive.
 */
export const authService = {
  setToken(token: string) {
    tokenStorage.setToken(token)
  },

  getToken() {
    return tokenStorage.getToken()
  },

  removeToken() {
    tokenStorage.removeToken()
  },

  decodeToken(): TokenPayload | null {
    const token = tokenStorage.getToken()
    if (!token) return null
    try {
      return jwtDecode<TokenPayload>(token)
    } catch {
      console.error('authService: Invalid token format')
      return null
    }
  },

  isTokenExpired() {
    const decoded = this.decodeToken()
    if (!decoded) return true
    return Date.now() >= decoded.exp * 1000
  },
}
