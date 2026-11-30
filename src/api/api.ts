import axios from 'axios'
import { tokenStorage } from '../utils/tokenStorage'

declare module 'axios' {
  export interface AxiosRequestConfig {
    skipAuth?: boolean
  }
}

const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000'

export const api = axios.create({
  baseURL: `${apiUrl}/api`,
})

api.interceptors.request.use((config) => {
  if (config.skipAuth) return config

  const token = tokenStorage.getToken()
  if (token && !tokenStorage.isTokenExpired()) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

const SESSION_EXPIRED_STATUSES = [401, 419]

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isSessionRequest = !error.config?.skipAuth

    if (isSessionRequest && SESSION_EXPIRED_STATUSES.includes(error.response?.status)) {
      import('../store/auth').then(({ useAuthStore }) => {
        useAuthStore.getState().logout()
      })
    }
    return Promise.reject(error)
  }
)
