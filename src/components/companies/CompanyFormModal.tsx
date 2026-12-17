import { useEffect, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'react-toastify'
import { Button, CircularProgress, Stack, TextField } from '@mui/material'
import type { Company } from '../../models/company'
import { companyService } from '../../services/company.service'
import { errorStatus } from '../../utils/apiError'
import { brandFilledBtnSx, secondaryOutlinedBtnSx, halfOnMobileSx } from '../../constants/styleComponents'
import { ModalStandard } from '../shared/ModalStandard'

const MAX_NAME = 150

interface CompanyFormModalProps {
  /** null creates a company. */
  companyId: number | null
  onClose: () => void
  onSaved: () => void
}

const backendNameError = (error: unknown): string | undefined =>
  (error as { response?: { data?: { errors?: { name?: string[] } } } })?.response?.data?.errors?.name?.[0]

export const CompanyFormModal = ({ companyId, onClose, onSaved }: CompanyFormModalProps) => {
  const { t } = useTranslation()
  const isEdit = companyId !== null
  const [loaded, setLoaded] = useState<Company | null>(null)
  const [name, setName] = useState('')
  const [error, setError] = useState<string | undefined>()
  const [saving, setSaving] = useState(false)

  // Read fresh: a stale list row could put an old name back on save.
  useEffect(() => {
    if (companyId === null) return
    let active = true
    companyService
      .get(companyId)
      .then((company) => {
        if (!active) return
        setLoaded(company)
        setName(company.name)
      })
      .catch(() => {
        if (!active) return
        toast.error(t('companies.loadCompanyError'))
        onClose()
      })
    return () => {
      active = false
    }
  }, [companyId, t, onClose])

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) {
      setError(t('companies.form.nameRequired'))
      return
    }
    if (isEdit && trimmed === loaded?.name) {
      toast.info(t('companies.form.noChanges'))
      onClose()
      return
    }

    setSaving(true)
    try {
      if (isEdit) {
        await companyService.update(companyId, { name: trimmed })
        toast.success(t('companies.form.updated'))
      } else {
        await companyService.create({ name: trimmed })
        toast.success(t('companies.form.created'))
      }
      onSaved()
      onClose()
    } catch (err) {
      if (errorStatus(err) === 409 && backendNameError(err)) {
        setError(t('companies.form.nameTaken'))
      } else if (errorStatus(err) === 409) {
        // 409 without a name error: someone deactivated it meanwhile.
        toast.info(t('companies.alreadyChanged'))
        onSaved()
        onClose()
      } else if (errorStatus(err) === 422) {
        setError(backendNameError(err) ?? t('genericErrors.unprocessableEntity'))
      } else {
        toast.error(t(isEdit ? 'companies.form.updateError' : 'companies.form.createError'))
      }
    } finally {
      setSaving(false)
    }
  }

  const loading = isEdit && !loaded

  return (
    <ModalStandard isOpen onClose={onClose} title={t(isEdit ? 'companies.form.editTitle' : 'companies.form.createTitle')} width={440}>
      {loading ? (
        <Stack alignItems="center" sx={{ py: 6 }}>
          <CircularProgress size={28} />
        </Stack>
      ) : (
        <form onSubmit={handleSubmit} noValidate>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField
              label={t('companies.form.name')}
              placeholder={t('companies.form.namePlaceholder')}
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                setError(undefined)
              }}
              error={Boolean(error)}
              helperText={error}
              slotProps={{ htmlInput: { maxLength: MAX_NAME } }}
              autoFocus
              fullWidth
            />
            <Stack direction="row" spacing={1.5} justifyContent="flex-end" sx={{ pt: 1 }}>
              <Button variant="outlined" onClick={onClose} disabled={saving} sx={{ ...secondaryOutlinedBtnSx, ...halfOnMobileSx }}>
                {t('cashRegister.cancel')}
              </Button>
              <Button type="submit" variant="contained" disabled={saving} sx={{ ...brandFilledBtnSx, ...halfOnMobileSx }}>
                {t(isEdit ? 'companies.form.save' : 'companies.form.create')}
              </Button>
            </Stack>
          </Stack>
        </form>
      )}
    </ModalStandard>
  )
}
