import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Alert, InputAdornment } from '@mui/material'
import { MailOutline } from '@mui/icons-material'
import { useLogin } from '../hooks/useLogin'
import { AuthCard } from '../components/ui/AuthCard'
import { SubmitButton } from '../components/ui/SubmitButton'
import { TextInput } from '../components/form/TextInput'
import { PasswordInput } from '../components/form/PasswordInput'

export const LoginPage = () => {
  const { t } = useTranslation()
  const { loading, errors, handleLogin, clearFieldError } = useLogin()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    handleLogin(email, password)
  }

  return (
    <AuthCard title={t('login.title')} subtitle={t('login.subtitle')}>
      {errors.form && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {t(errors.form)}
        </Alert>
      )}

      {/* 22px between fields, as in the design. */}
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-[22px]">
        <TextInput
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          label={t('login.fields.email')}
          placeholder={t('login.fields.emailPlaceholder')}
          value={email}
          onChange={(e) => {
            setEmail(e.target.value)
            clearFieldError('email')
          }}
          disabled={loading}
          errorMessage={errors.email && t(errors.email)}
          startAdornment={
            <InputAdornment position="start">
              <MailOutline sx={{ fontSize: 19, color: '#737a90' }} />
            </InputAdornment>
          }
        />

        <PasswordInput
          id="password"
          name="password"
          autoComplete="current-password"
          label={t('login.fields.password')}
          placeholder={t('login.fields.passwordPlaceholder')}
          value={password}
          onChange={(e) => {
            setPassword(e.target.value)
            clearFieldError('password')
          }}
          disabled={loading}
          errorMessage={errors.password && t(errors.password)}
        />

        {/* 22px of gap + 4px here = the 26px the design puts above the button. */}
        <SubmitButton loading={loading} sx={{ mt: '4px' }}>
          {t('login.button.signIn')}
        </SubmitButton>
      </form>
    </AuthCard>
  )
}
