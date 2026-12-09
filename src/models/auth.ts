import type { Store } from './store'
export interface LoginRequest {
  email: string
  password: string
}

export interface LoginResponse {
  data: {
    token: string
    expiresAt: string
    user: {
      id: string
      name: string
      email: string
      role: string
      status: string
      mustChangePassword: boolean
    }
    store: Store | null
  }
}
