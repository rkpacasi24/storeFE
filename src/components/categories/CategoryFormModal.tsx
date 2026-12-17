import { useEffect, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'react-toastify'
import { Button, CircularProgress, Stack, TextField } from '@mui/material'
import type { Category } from '../../models/category'
import { categoryService } from '../../services/category.service'
import { errorStatus } from '../../utils/apiError'
import { brandFilledBtnSx, secondaryOutlinedBtnSx, halfOnMobileSx } from '../../constants/styleComponents'
import { ModalStandard } from '../shared/ModalStandard'

const MAX_NAME = 100

interface CategoryFormModalProps {
  categoryId: number | null
  onClose: () => void
  onSaved: () => void
}

const backendNameError = (error: unknown): string | undefined =>
  (error as { response?: { data?: { errors?: { name?: string[] } } } })?.response?.data?.errors?.name?.[0]

export const CategoryFormModal = ({ categoryId, onClose, onSaved }: CategoryFormModalProps) => {
  const { t } = useTranslation()
  const isEdit = categoryId !== null
  const [loaded, setLoaded] = useState<Category | null>(null)
  const [name, setName] = useState('')
  const [error, setError] = useState<string | undefined>()
  const [saving, setSaving] = useState(false)

  // Read fresh: a stale list row could put an old name back on save.
  useEffect(() => {
    if (categoryId === null) return
    let active = true
    categoryService
      .get(categoryId)
      .then((category) => {
        if (!active) return
        setLoaded(category)
        setName(category.name)
      })
      .catch(() => {
        if (!active) return
        toast.error(t('categories.loadCategoryError'))
        onClose()
      })
    return () => {
      active = false
    }
  }, [categoryId, t, onClose])

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) {
      setError(t('categories.form.nameRequired'))
      return
    }
    if (isEdit && trimmed === loaded?.name) {
      toast.info(t('categories.form.noChanges'))
      onClose()
      return
    }

    setSaving(true)
    try {
      if (isEdit) {
        await categoryService.update(categoryId, { name: trimmed })
        toast.success(t('categories.form.updated'))
      } else {
        await categoryService.create({ name: trimmed })
        toast.success(t('categories.form.created'))
      }
      onSaved()
      onClose()
    } catch (err) {
      if (errorStatus(err) === 409 && backendNameError(err)) {
        setError(t('categories.form.nameTaken'))
      } else if (errorStatus(err) === 409) {
        // 409 without a name error: someone deactivated it meanwhile.
        toast.info(t('categories.alreadyChanged'))
        onSaved()
        onClose()
      } else if (errorStatus(err) === 422) {
        setError(backendNameError(err) ?? t('genericErrors.unprocessableEntity'))
      } else {
        toast.error(t(isEdit ? 'categories.form.updateError' : 'categories.form.createError'))
      }
    } finally {
      setSaving(false)
    }
  }

  const loading = isEdit && !loaded

  return (
    <ModalStandard isOpen onClose={onClose} title={t(isEdit ? 'categories.form.editTitle' : 'categories.form.createTitle')} width={440}>
      {loading ? (
        <Stack alignItems="center" sx={{ py: 6 }}>
          <CircularProgress size={28} />
        </Stack>
      ) : (
        <form onSubmit={handleSubmit} noValidate>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField
              label={t('categories.form.name')}
              placeholder={t('categories.form.namePlaceholder')}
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
                {t(isEdit ? 'categories.form.save' : 'categories.form.create')}
              </Button>
            </Stack>
          </Stack>
        </form>
      )}
    </ModalStandard>
  )
}
