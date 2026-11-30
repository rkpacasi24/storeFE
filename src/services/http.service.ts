import { api } from '../api/api'
import type { AxiosRequestConfig } from 'axios'

export const httpService = {
  get: async <T>(
    url: string,
    config?: AxiosRequestConfig,
    customError = false,
    skipAuth = false
  ): Promise<T> => {
    try {
      const { data } = await api.get<T>(url, { ...config, skipAuth })
      return data
    } catch (error) {
      if (skipAuth) {
        throw error
      }
      if (customError) {
        return handleError(error, customError)
      }
      return handleError(error)
    }
  },

  post: async <T>(
    url: string,
    body: any,
    config?: AxiosRequestConfig,
    customError = false,
    skipAuth = false
  ): Promise<T> => {
    try {
      const { data } = await api.post<T>(url, body, { ...config, skipAuth })
      return data
    } catch (error) {
      if (skipAuth) {
        throw error
      }
      if (customError) {
        return handleError(error, customError)
      }
      return handleError(error)
    }
  },

  put: async <T>(
    url: string,
    body: any,
    config?: AxiosRequestConfig,
    customError = false,
    skipAuth = false
  ): Promise<T> => {
    try {
      const { data } = await api.put<T>(url, body, { ...config, skipAuth })
      return data
    } catch (error) {
      if (skipAuth) {
        throw error
      }
      if (customError) {
        return handleError(error, customError)
      }
      return handleError(error)
    }
  },

  delete: async <T>(
    url: string,
    config?: AxiosRequestConfig,
    customError = false,
    skipAuth = false
  ): Promise<T> => {
    try {
      const { data } = await api.delete<T>(url, { ...config, skipAuth })
      return data
    } catch (error) {
      if (skipAuth) {
        throw error
      }
      if (customError) {
        return handleError(error, customError)
      }
      return handleError(error)
    }
  },
}

/**
 * Maps a failed response to what the caller should throw.
 *
 * It does not navigate. A 401 is already turned into a logout by the response
 * interceptor in `api.ts`, and the guards react to `logged` turning false by
 * routing to /login; a 403 mid-session is an error to show, not a reason to
 * throw the user out of the page. Navigating from here would either do nothing
 * (the old `location.hash`, dead under BrowserRouter) or force a full reload
 * and lose the app state.
 */
const handleError = (error: any, customError = false) => {
  const status = error.response?.status

  if (!customError) {
    switch (status) {
      case 500:
        throw 'genericErrors.internalServerError'
      case 422:
        throw 'genericErrors.unprocessableEntity'
      case 404:
        throw 'genericErrors.notFound'
      case 428:
        throw { code: 'offlineMode', data: error.response?.data }
    }
  }
  throw error
}
