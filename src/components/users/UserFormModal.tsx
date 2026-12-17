import { useEffect, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'react-toastify'
import { Button, CircularProgress, IconButton, InputAdornment, MenuItem, Stack, TextField } from '@mui/material'
import { VisibilityOffOutlined, VisibilityOutlined } from '@mui/icons-material'
import type { UpdateUserRequest, User } from '../../models/user'
import { userService } from '../../services/user.service'
import { ROLE_ADMIN, ROLE_SELLER } from '../../constants/roles'
import { getRoleLabel } from '../../utils/roleLabel'
import { errorStatus } from '../../utils/apiError'
import { brandFilledBtnSx, secondaryOutlinedBtnSx, halfOnMobileSx } from '../../constants/styleComponents'
import { ModalStandard } from '../shared/ModalStandard'

const FORM_ID = 'user-form'

const ROLES = [ROLE_ADMIN, ROLE_SELLER]
const MIN_PASSWORD = 8
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

interface UserFormModalProps {
  /** null creates a user; otherwise it is edited, read fresh from the backend. */
  userId: string | null
  isSelf: boolean
  onClose: () => void
  onSaved: () => void
}

interface Form {
  name: string
  email: string
  role: string
  password: string
  confirmPassword: string
}

type Errors = Partial<Record<keyof Form, string>>

const EMPTY: Form = { name: '', email: '', role: ROLE_SELLER, password: '', confirmPassword: '' }

/** The backend's field errors (`{ errors: { field: [message] } }`), first message of each. */
const backendFieldErrors = (error: unknown): Errors => {
  const errors = (error as { response?: { data?: { errors?: Record<string, string[]> } } })?.response?.data?.errors
  if (!errors) return {}
  return Object.fromEntries(Object.entries(errors).map(([field, messages]) => [field, messages[0]]))
}

/** Create or edit a user: name, email, role and password (optional when editing). */
export const UserFormModal = ({ userId, isSelf, onClose, onSaved }: UserFormModalProps) => {
  const { t } = useTranslation()
  const isEdit = userId !== null
  const [loaded, setLoaded] = useState<User | null>(null)
  const [form, setForm] = useState<Form>(EMPTY)
  const [errors, setErrors] = useState<Errors>({})
  const [showPassword, setShowPassword] = useState(false)
  const [saving, setSaving] = useState(false)

  // Read fresh, not from the list row, so a stale row never puts old data back on save.
  useEffect(() => {
    if (!userId) return
    let active = true
    userService
      .get(userId)
      .then((user) => {
        if (!active) return
        setLoaded(user)
        setForm({ ...EMPTY, name: user.name ?? '', email: user.email ?? '', role: user.role })
      })
      .catch(() => {
        if (!active) return
        toast.error(t('users.loadUserError'))
        onClose()
      })
    return () => {
      active = false
    }
  }, [userId, t, onClose])

  const set = (field: keyof Form) => (value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  const validate = (): Errors => {
    const next: Errors = {}
    if (!form.name.trim()) next.name = t('users.form.nameRequired')
    if (!EMAIL_PATTERN.test(form.email.trim())) next.email = t('users.form.emailInvalid')
    const passwordTyped = form.password !== ''
    if (!isEdit || passwordTyped) {
      if (form.password.length < MIN_PASSWORD) next.password = t('users.form.passwordMin', { count: MIN_PASSWORD })
      if (form.confirmPassword !== form.password) next.confirmPassword = t('users.form.passwordMismatch')
    }
    return next
  }

  /** Only what changed, so an edit never rewrites a field someone else just changed. */
  const changes = (): UpdateUserRequest => {
    const body: UpdateUserRequest = {}
    if (form.name.trim() !== loaded?.name) body.name = form.name.trim()
    if (form.email.trim().toLowerCase() !== loaded?.email) body.email = form.email.trim()
    if (form.role !== loaded?.role) body.role = form.role
    if (form.password) body.password = form.password
    return body
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const found = validate()
    setErrors(found)
    if (Object.keys(found).length > 0) return

    const body = isEdit ? changes() : null
    if (body && Object.keys(body).length === 0) {
      toast.info(t('users.form.noChanges'))
      onClose()
      return
    }

    setSaving(true)
    try {
      if (isEdit) {
        await userService.update(userId, body!)
        toast.success(t('users.form.updated'))
      } else {
        const { name, email, role, password } = form
        await userService.create({ name: name.trim(), email: email.trim(), role, password })
        toast.success(t('users.form.created'))
      }
      onSaved()
      onClose()
    } catch (error) {
      if (errorStatus(error) === 409) {
        setErrors({ email: t('users.form.emailTaken') })
      } else if (errorStatus(error) === 422) {
        setErrors(backendFieldErrors(error))
        toast.error(t('genericErrors.unprocessableEntity'))
      } else {
        toast.error(t(isEdit ? 'users.form.updateError' : 'users.form.createError'))
      }
    } finally {
      setSaving(false)
    }
  }

  const loading = isEdit && !loaded
  const passwordAdornment = {
    endAdornment: (
      <InputAdornment position="end">
        <IconButton
          onClick={() => setShowPassword((v) => !v)}
          onMouseDown={(e) => e.preventDefault()}
          aria-label={t(showPassword ? 'login.hidePassword' : 'login.showPassword')}
          edge="end"
          size="small"
        >
          {showPassword ? <VisibilityOffOutlined fontSize="small" /> : <VisibilityOutlined fontSize="small" />}
        </IconButton>
      </InputAdornment>
    ),
  }

  const footer = loading ? undefined : (
    <Stack direction="row" spacing={1.5} justifyContent="flex-end">
      <Button variant="outlined" onClick={onClose} disabled={saving} sx={{ ...secondaryOutlinedBtnSx, ...halfOnMobileSx }}>
        {t('cashRegister.cancel')}
      </Button>
      <Button type="submit" form={FORM_ID} variant="contained" disabled={saving} sx={{ ...brandFilledBtnSx, ...halfOnMobileSx }}>
        {t(isEdit ? 'users.form.save' : 'users.form.create')}
      </Button>
    </Stack>
  )

  return (
    <ModalStandard
      isOpen
      onClose={onClose}
      title={t(isEdit ? 'users.form.editTitle' : 'users.form.createTitle')}
      width={520}
      fullScreenOnMobile
      footer={footer}
    >
      {loading ? (
        <Stack alignItems="center" sx={{ py: 6 }}>
          <CircularProgress size={28} />
        </Stack>
      ) : (
        <form id={FORM_ID} onSubmit={handleSubmit} noValidate>
          <Stack spacing={1.5} sx={{ pt: 1 }}>
            <TextField
              label={t('users.form.name')}
              value={form.name}
              onChange={(e) => set('name')(e.target.value)}
              error={Boolean(errors.name)}
              helperText={errors.name}
              slotProps={{ htmlInput: { maxLength: 100 } }}
              autoFocus
              fullWidth
            />
            <TextField
              label={t('users.form.email')}
              type="email"
              value={form.email}
              onChange={(e) => set('email')(e.target.value)}
              error={Boolean(errors.email)}
              helperText={errors.email}
              autoComplete="off"
              slotProps={{ htmlInput: { maxLength: 255 } }}
              fullWidth
            />
            <TextField
              select
              label={t('users.form.role')}
              value={form.role}
              onChange={(e) => set('role')(e.target.value)}
              disabled={isSelf}
              error={Boolean(errors.role)}
              helperText={errors.role ?? (isSelf ? t('users.form.selfRole') : undefined)}
              fullWidth
            >
              {ROLES.map((role) => (
                <MenuItem key={role} value={role}>
                  {getRoleLabel(t, role)}
                </MenuItem>
              ))}
            </TextField>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                label={t('users.form.password')}
                type={showPassword ? 'text' : 'password'}
                value={form.password}
                onChange={(e) => set('password')(e.target.value)}
                error={Boolean(errors.password)}
                helperText={errors.password ?? (isEdit ? t('users.form.passwordKeep') : t('users.form.passwordMin', { count: MIN_PASSWORD }))}
                autoComplete="new-password"
                slotProps={{ input: passwordAdornment, htmlInput: { maxLength: 72 } }}
                fullWidth
              />
              <TextField
                label={t('users.form.confirmPassword')}
                type={showPassword ? 'text' : 'password'}
                value={form.confirmPassword}
                onChange={(e) => set('confirmPassword')(e.target.value)}
                error={Boolean(errors.confirmPassword)}
                helperText={errors.confirmPassword}
                autoComplete="new-password"
                disabled={isEdit && !form.password}
                slotProps={{ htmlInput: { maxLength: 72 } }}
                fullWidth
              />
            </Stack>
          </Stack>
        </form>
      )}
    </ModalStandard>
  )
}
