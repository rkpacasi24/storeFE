import { useEffect, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'react-toastify'
import { Button, CircularProgress, MenuItem, Stack, TextField } from '@mui/material'
import type { Category } from '../../models/category'
import type { Company } from '../../models/company'
import type { CreateProductRequest, Product, UpdateProductRequest } from '../../models/product'
import { productService } from '../../services/product.service'
import { errorStatus } from '../../utils/apiError'
import { brandFilledBtnSx, secondaryOutlinedBtnSx, halfOnMobileSx } from '../../constants/styleComponents'
import { ModalStandard } from '../shared/ModalStandard'
import { CurrencyInput } from '../shared/form/CurrencyInput'
import { formatMoney } from '../../utils/money'

const FORM_ID = 'product-form'

const STOCK_PATTERN = /^\d{0,9}$/

interface ProductFormModalProps {
  /** null creates a product; otherwise it is edited, read fresh from the backend. */
  productId: number | null
  categories: Category[]
  companies: Company[]
  onClose: () => void
  onSaved: () => void
}

interface Form {
  name: string
  /** '' means none. */
  categoryId: string
  companyId: string
  price: number | undefined
  basePrice: number | undefined
  /** As typed, so the field can be empty while editing. */
  stock: string
  /** '' means no minimum. */
  minStock: string
}

type Errors = Partial<Record<keyof Form, string>>

const EMPTY: Form = { name: '', categoryId: '', companyId: '', price: undefined, basePrice: undefined, stock: '0', minStock: '' }

/** Backend field names to the form's. */
const FIELD_OF: Record<string, keyof Form> = {
  name: 'name',
  category_id: 'categoryId',
  company_id: 'companyId',
  price: 'price',
  base_price: 'basePrice',
  stock: 'stock',
  min_stock: 'minStock',
}

/** The backend's field errors (`{ errors: { field: [message] } }`), first message of each. */
const backendFieldErrors = (error: unknown): Errors => {
  const errors = (error as { response?: { data?: { errors?: Record<string, string[]> } } })?.response?.data?.errors
  if (!errors) return {}
  return Object.fromEntries(Object.entries(errors).map(([field, messages]) => [FIELD_OF[field] ?? field, messages[0]]))
}

const toRequest = (form: Form): CreateProductRequest => ({
  name: form.name.trim(),
  category_id: form.categoryId ? Number(form.categoryId) : null,
  company_id: form.companyId ? Number(form.companyId) : null,
  price: form.price ?? 0,
  base_price: form.basePrice ?? null,
  stock: Number(form.stock),
  min_stock: form.minStock === '' ? null : Number(form.minStock),
})

// The selects only list active rows: a product's current one stays as an option even if it was deactivated.
const withCurrent = <T extends { id: number }>(options: T[], current: T | null | undefined): T[] =>
  current && !options.some((option) => option.id === current.id) ? [...options, current] : options

/** Create or edit a product: name, company, category, prices, stock and minimum stock. */
export const ProductFormModal = ({ productId, categories, companies, onClose, onSaved }: ProductFormModalProps) => {
  const { t } = useTranslation()
  const isEdit = productId !== null
  const [loaded, setLoaded] = useState<Product | null>(null)
  const [form, setForm] = useState<Form>(EMPTY)
  const [errors, setErrors] = useState<Errors>({})
  const [saving, setSaving] = useState(false)

  // Read fresh, not from the list row, so a stale row never puts old data back on save.
  useEffect(() => {
    if (productId === null) return
    let active = true
    productService
      .get(productId)
      .then((product) => {
        if (!active) return
        setLoaded(product)
        setForm({
          name: product.name ?? '',
          categoryId: product.category_id ? String(product.category_id) : '',
          companyId: product.company_id ? String(product.company_id) : '',
          price: product.price ?? undefined,
          basePrice: product.base_price ?? undefined,
          stock: String(product.stock),
          minStock: product.min_stock === null ? '' : String(product.min_stock),
        })
      })
      .catch(() => {
        if (!active) return
        toast.error(t('products.loadProductError'))
        onClose()
      })
    return () => {
      active = false
    }
  }, [productId, t, onClose])

  const set =
    <K extends keyof Form>(field: K) =>
    (value: Form[K]) => {
      setForm((prev) => ({ ...prev, [field]: value }))
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }

  const validate = (): Errors => {
    const next: Errors = {}
    if (!form.name.trim()) next.name = t('products.form.nameRequired')
    if (form.price === undefined || form.price <= 0) next.price = t('products.form.priceRequired')
    if (form.stock === '') next.stock = t('products.form.stockRequired')
    return next
  }

  /** Only what changed, so an edit never rewrites a field someone else just changed (the stock after a sale). */
  const changes = (): UpdateProductRequest => {
    const request = toRequest(form)
    const body: UpdateProductRequest = {}
    if (request.name !== loaded?.name) body.name = request.name
    if (request.category_id !== loaded?.category_id) body.category_id = request.category_id
    if (request.company_id !== loaded?.company_id) body.company_id = request.company_id
    if (request.price !== loaded?.price) body.price = request.price
    if (request.base_price !== loaded?.base_price) body.base_price = request.base_price
    if (request.stock !== loaded?.stock) body.stock = request.stock
    if (request.min_stock !== loaded?.min_stock) body.min_stock = request.min_stock
    return body
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const found = validate()
    setErrors(found)
    if (Object.keys(found).length > 0) return

    const body = isEdit ? changes() : null
    if (body && Object.keys(body).length === 0) {
      toast.info(t('products.form.noChanges'))
      onClose()
      return
    }

    setSaving(true)
    try {
      if (isEdit) {
        await productService.update(productId, body!)
        toast.success(t('products.form.updated'))
      } else {
        await productService.create(toRequest(form))
        toast.success(t('products.form.created'))
      }
      onSaved()
      onClose()
    } catch (error) {
      if (errorStatus(error) === 409 && backendFieldErrors(error).name) {
        setErrors({ name: t('products.form.nameTaken') })
      } else if (errorStatus(error) === 422) {
        setErrors(backendFieldErrors(error))
        toast.error(t('genericErrors.unprocessableEntity'))
      } else {
        toast.error(t(isEdit ? 'products.form.updateError' : 'products.form.createError'))
      }
    } finally {
      setSaving(false)
    }
  }

  const loading = isEdit && !loaded
  const optionLabel = (row: { id: number; name: string }, active: { id: number }[]) =>
    active.some((option) => option.id === row.id) ? row.name : `${row.name} (${t('products.form.inactive')})`
  const profit = form.price !== undefined && form.basePrice !== undefined ? form.price - form.basePrice : undefined
  const priceHint =
    profit === undefined ? undefined : profit < 0 ? t('products.form.priceBelowCost') : t('products.form.profit', { amount: formatMoney(profit) })

  const footer = loading ? undefined : (
    <Stack direction="row" spacing={1.5} justifyContent="flex-end">
      <Button variant="outlined" onClick={onClose} disabled={saving} sx={{ ...secondaryOutlinedBtnSx, ...halfOnMobileSx }}>
        {t('cashRegister.cancel')}
      </Button>
      <Button type="submit" form={FORM_ID} variant="contained" disabled={saving} sx={{ ...brandFilledBtnSx, ...halfOnMobileSx }}>
        {t(isEdit ? 'products.form.save' : 'products.form.create')}
      </Button>
    </Stack>
  )

  return (
    <ModalStandard
      isOpen
      onClose={onClose}
      title={t(isEdit ? 'products.form.editTitle' : 'products.form.createTitle')}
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
              label={t('products.form.name')}
              value={form.name}
              onChange={(e) => set('name')(e.target.value)}
              error={Boolean(errors.name)}
              helperText={errors.name}
              slotProps={{ htmlInput: { maxLength: 150 } }}
              autoFocus
              fullWidth
            />
            <Stack direction="row" spacing={2}>
              <TextField
                select
                label={t('products.form.company')}
                value={form.companyId}
                onChange={(e) => set('companyId')(e.target.value)}
                error={Boolean(errors.companyId)}
                helperText={errors.companyId}
                slotProps={{ inputLabel: { shrink: true }, select: { displayEmpty: true } }}
                fullWidth
              >
                <MenuItem value="">{t('products.noCompany')}</MenuItem>
                {withCurrent(companies, loaded?.company).map((company) => (
                  <MenuItem key={company.id} value={String(company.id)}>
                    {optionLabel(company, companies)}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                select
                label={t('products.form.category')}
                value={form.categoryId}
                onChange={(e) => set('categoryId')(e.target.value)}
                error={Boolean(errors.categoryId)}
                helperText={errors.categoryId}
                slotProps={{ inputLabel: { shrink: true }, select: { displayEmpty: true } }}
                fullWidth
              >
                <MenuItem value="">{t('products.noCategory')}</MenuItem>
                {withCurrent(categories, loaded?.category).map((category) => (
                  <MenuItem key={category.id} value={String(category.id)}>
                    {optionLabel(category, categories)}
                  </MenuItem>
                ))}
              </TextField>
            </Stack>
            <Stack direction="row" spacing={2}>
              <CurrencyInput
                label={t('products.form.basePrice')}
                value={form.basePrice}
                onChange={set('basePrice')}
                error={errors.basePrice}
                helperText={t('products.form.basePriceHint')}
              />
              <CurrencyInput
                label={t('products.form.price')}
                value={form.price}
                onChange={set('price')}
                error={errors.price}
                helperText={priceHint}
              />
            </Stack>
            <Stack direction="row" spacing={2}>
              <TextField
                label={t('products.form.minStock')}
                value={form.minStock}
                onChange={(e) => STOCK_PATTERN.test(e.target.value) && set('minStock')(e.target.value)}
                error={Boolean(errors.minStock)}
                helperText={errors.minStock ?? t('products.form.minStockHint')}
                slotProps={{ htmlInput: { inputMode: 'numeric' } }}
                fullWidth
              />
              <TextField
                label={t('products.form.stock')}
                value={form.stock}
                onChange={(e) => STOCK_PATTERN.test(e.target.value) && set('stock')(e.target.value)}
                error={Boolean(errors.stock)}
                helperText={errors.stock ?? (isEdit ? t('products.form.stockHint') : undefined)}
                slotProps={{ htmlInput: { inputMode: 'numeric' } }}
                fullWidth
              />
            </Stack>
          </Stack>
        </form>
      )}
    </ModalStandard>
  )
}
