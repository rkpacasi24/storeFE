import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useAuthStore } from '../store/auth'
import { authService } from '../services/auth.service'
import { getFirstRoute } from '../constants/siteLinks'
import { ROUTES } from '../constants/routes'
import { isValidEmail } from '../utils/validators'

interface LoginErrors {
  email?: string
  password?: string
  form?: string
}

export const useLogin = () => {
  const navigate = useNavigate()
  const authLogin = useAuthStore((state) => state.login)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<LoginErrors>({})

  /** Fills `errors` and reports whether the form may be sent. */
  const validateForm = (email: string, password: string): boolean => {
    const newErrors: LoginErrors = {}

    if (!email) {
      newErrors.email = 'login.errors.requiredEmail'
    } else if (!isValidEmail(email)) {
      newErrors.email = 'login.errors.invalidEmail'
    }

    if (!password) {
      newErrors.password = 'login.errors.requiredPassword'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  /** Clears the error of the field being edited, plus the form-level one:
   *  both refer to the previous attempt and stop applying as soon as the
   *  user starts typing. */
  const clearFieldError = (field: 'email' | 'password') => {
    setErrors((prev) => {
      if (!prev[field] && !prev.form) return prev
      const next = { ...prev }
      delete next[field]
      delete next.form
      return next
    })
  }

  const handleLogin = async (email: string, password: string) => {
    /* Guards the request itself, not just the button: a second submit while
       one is in flight would race two sessions. */
    if (loading) return

    if (!validateForm(email, password)) return

    setLoading(true)
    try {
      /* Sent trimmed, because that is what was validated: `isValidEmail`
         ignores surrounding blanks, and the API does not — a pasted address
         with a stray space would pass here and come back a 400. */
      const response = await authService.login(email.trim(), password)
      const { token, expiresAt, user, company } = response.data

      authLogin(user, company, token, expiresAt)

      if (user.mustChangePassword) {
        navigate(ROUTES.CHANGE_PASSWORD, { replace: true })
        return
      }

      /* No allowed route for this role means there is nothing to open, the
         same conclusion PublicRoute reaches. Sending them to /login instead
         would just bounce off that guard. */
      navigate(getFirstRoute(user.role) ?? ROUTES.FORBIDDEN, { replace: true })
    } catch (error: any) {
      const invalidCredentials = error?.response?.status === 401
      setErrors({
        form: invalidCredentials ? 'login.errors.invalidCredentials' : 'login.errors.loginFailed',
      })
    } finally {
      setLoading(false)
    }
  }

  return {
    loading,
    errors,
    handleLogin,
    clearFieldError,
  }
}
