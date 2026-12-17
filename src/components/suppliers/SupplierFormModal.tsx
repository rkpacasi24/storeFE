import { useEffect, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'react-toastify'
import { Button, CircularProgress, Stack, TextField } from '@mui/material'
import type { Supplier, SupplierRequest } from '../../models/supplier'
import { supplierService } from '../../services/supplier.service'
import { errorStatus } from '../../utils/apiError'
import { brandFilledBtnSx, secondaryOutlinedBtnSx, halfOnMobileSx } from '../../constants/styleComponents'
import { ModalStandard } from '../shared/ModalStandard'

const MAX_NAME = 150
const MAX_PHONE = 20
const PHONE_PATTERN = /^[0-9+\- ]*$/

interface SupplierFormModalProps {
  /** null creates a supplier. */
  supplierId: number | null
  onClose: () => void
  onSaved: () => void
}

interface Form {
  name: string
  phone: string
}

type Errors = Partial<Record<keyof Form, string>>

const backendErrors = (error: unknown): Errors => {
  const errors = (error as { response?: { data?: { errors?: Record<string, string[]> } } })?.response?.data?.errors
  if (!errors) return {}
  return { name: errors.name?.[0], phone: errors.phone?.[0] }
}

export const SupplierFormModal = ({ supplierId, onClose, onSaved }: SupplierFormModalProps) => {
  const { t } = useTranslation()
  const isEdit = supplierId !== null
  const [loaded, setLoaded] = useState<Supplier | null>(null)
  const [form, setForm] = useState<Form>({ name: '', phone: '' })
  const [errors, setErrors] = useState<Errors>({})
  const [saving, setSaving] = useState(false)

  // Read fresh: a stale list row could put old data back on save.
  useEffect(() => {
    if (supplierId === null) return
    let active = true
    supplierService
      .get(supplierId)
      .then((supplier) => {
        if (!active) return
        setLoaded(supplier)
        setForm({ name: supplier.name, phone: supplier.phone ?? '' })
      })
      .catch(() => {
        if (!active) return
        toast.error(t('suppliers.loadSupplierError'))
        onClose()
      })
    return () => {
      active = false
    }
  }, [supplierId, t, onClose])

  const set = (field: keyof Form) => (value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  const validate = (): Errors => {
    const next: Errors = {}
    if (!form.name.trim()) next.name = t('suppliers.form.nameRequired')
    if (!PHONE_PATTERN.test(form.phone)) next.phone = t('suppliers.form.phoneInvalid')
    return next
  }

  const changes = (): SupplierRequest => {
    const body: SupplierRequest = {}
    const phone = form.phone.trim() || null
    if (form.name.trim() !== loaded?.name) body.name = form.name.trim()
    if (phone !== loaded?.phone) body.phone = phone
    return body
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const found = validate()
    setErrors(found)
    if (Object.keys(found).length > 0) return

    const body = isEdit ? changes() : { name: form.name.trim(), phone: form.phone.trim() || null }
    if (isEdit && Object.keys(body).length === 0) {
      toast.info(t('suppliers.form.noChanges'))
      onClose()
      return
    }

    setSaving(true)
    try {
      if (isEdit) {
        await supplierService.update(supplierId, body)
        toast.success(t('suppliers.form.updated'))
      } else {
        await supplierService.create(body)
        toast.success(t('suppliers.form.created'))
      }
      onSaved()
      onClose()
    } catch (err) {
      const fieldErrors = backendErrors(err)
      if (errorStatus(err) === 409 && fieldErrors.name) {
        setErrors({ name: t('suppliers.form.nameTaken') })
      } else if (errorStatus(err) === 409) {
        // 409 without a name error: someone deactivated it meanwhile.
        toast.info(t('suppliers.alreadyChanged'))
        onSaved()
        onClose()
      } else if (errorStatus(err) === 422) {
        setErrors({ name: fieldErrors.name, phone: fieldErrors.phone && t('suppliers.form.phoneInvalid') })
      } else {
        toast.error(t(isEdit ? 'suppliers.form.updateError' : 'suppliers.form.createError'))
      }
    } finally {
      setSaving(false)
    }
  }

  const loading = isEdit && !loaded

  return (
    <ModalStandard isOpen onClose={onClose} title={t(isEdit ? 'suppliers.form.editTitle' : 'suppliers.form.createTitle')} width={460}>
      {loading ? (
        <Stack alignItems="center" sx={{ py: 6 }}>
          <CircularProgress size={28} />
        </Stack>
      ) : (
        <form onSubmit={handleSubmit} noValidate>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField
              label={t('suppliers.form.name')}
              placeholder={t('suppliers.form.namePlaceholder')}
              value={form.name}
              onChange={(e) => set('name')(e.target.value)}
              error={Boolean(errors.name)}
              helperText={errors.name}
              slotProps={{ htmlInput: { maxLength: MAX_NAME } }}
              autoFocus
              fullWidth
            />
            <TextField
              label={t('suppliers.form.phone')}
              placeholder={t('suppliers.form.phonePlaceholder')}
              value={form.phone}
              onChange={(e) => set('phone')(e.target.value)}
              error={Boolean(errors.phone)}
              helperText={errors.phone ?? t('suppliers.form.phoneHint')}
              type="tel"
              slotProps={{ htmlInput: { maxLength: MAX_PHONE, inputMode: 'tel' } }}
              fullWidth
            />
            <Stack direction="row" spacing={1.5} justifyContent="flex-end" sx={{ pt: 1 }}>
              <Button variant="outlined" onClick={onClose} disabled={saving} sx={{ ...secondaryOutlinedBtnSx, ...halfOnMobileSx }}>
                {t('cashRegister.cancel')}
              </Button>
              <Button type="submit" variant="contained" disabled={saving} sx={{ ...brandFilledBtnSx, ...halfOnMobileSx }}>
                {t(isEdit ? 'suppliers.form.save' : 'suppliers.form.create')}
              </Button>
            </Stack>
          </Stack>
        </form>
      )}
    </ModalStandard>
  )
}
