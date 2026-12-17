import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'react-toastify'
import {
  Autocomplete,
  Box,
  Button,
  Chip,
  IconButton,
  InputAdornment,
  MenuItem,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from '@mui/material'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline'
import EventIcon from '@mui/icons-material/Event'
import type { Product } from '../../models/product'
import type { Supplier } from '../../models/supplier'
import type { CreatePurchaseRequest, PurchasePaidWith } from '../../models/purchase'
import { productService } from '../../services/product.service'
import { purchaseService } from '../../services/purchase.service'
import { shiftService } from '../../services/shift.service'
import { errorCode, errorStatus } from '../../utils/apiError'
import { formatMoney, fromCents, toCents } from '../../utils/money'
import { formatDay, todayDay } from '../../utils/date'
import { brandFilledBtnSx, halfOnMobileSx, infoToggleSelectedSx, secondaryOutlinedBtnSx } from '../../constants/styleComponents'
import { ModalStandard } from '../shared/ModalStandard'
import { CurrencyInput } from '../shared/form/CurrencyInput'

const UNITS_PATTERN = /^\d{0,6}$/
const MAX_NOTE = 255

const paidWithButtonsSx = {
  '& .MuiToggleButton-root': {
    flex: 1,
    textTransform: 'none',
    lineHeight: 1.2,
    fontWeight: 700,
    fontSize: '0.85rem',
    borderColor: 'var(--color-line-strong)',
    color: 'var(--color-secondary)',
  },
  '& .Mui-selected': infoToggleSelectedSx,
}
const FORM_ID = 'purchase-form'

interface Line {
  product: Product
  /** As typed, so the field can be empty. */
  quantity: string
  total: number | undefined
  expiry: string
}

interface LineErrors {
  quantity?: string
  total?: string
}

interface Errors {
  supplier?: string
  date?: string
  lines?: string
  byProduct: Record<number, LineErrors>
}

const NO_ERRORS: Errors = { byProduct: {} }

interface PurchaseFormModalProps {
  /** Active suppliers. */
  suppliers: Supplier[]
  onClose: () => void
  onSaved: () => void
  /** Opened from the register: "Efectivo de la caja" comes chosen. */
  fromRegister?: boolean
}

const lineTotalCents = (line: Line) => toCents(line.total ?? 0)

const unitCost = (line: Line): number | null => {
  const quantity = Number(line.quantity)
  if (!quantity || !line.total) return null
  return fromCents(Math.round(lineTotalCents(line) / quantity))
}

interface ExpiryChipProps {
  value: string
  onChange: (value: string) => void
}

/** Optional expiry: a small "Vence" button that opens the date picker; once set, a chip with the day whose cross clears it. */
const ExpiryChip = ({ value, onChange }: ExpiryChipProps) => {
  const { t } = useTranslation()
  const input = useRef<HTMLInputElement>(null)
  const open = () => {
    const field = input.current
    if (!field) return
    if (typeof field.showPicker === 'function') field.showPicker()
    else field.click()
  }
  return (
    <Box sx={{ position: 'relative', flexShrink: 0 }}>
      {value ? (
        <Tooltip title={t('purchases.form.expiresOn', { date: formatDay(value) })}>
          <Chip
            size="small"
            icon={<EventIcon />}
            label={t('purchases.form.expiresOn', { date: formatDay(value).slice(0, 5) })}
            onClick={open}
            onDelete={() => onChange('')}
          />
        </Tooltip>
      ) : (
        <Button
          size="small"
          onClick={open}
          startIcon={<EventIcon />}
          aria-label={t('purchases.form.expiry')}
          sx={{ textTransform: 'none', color: 'var(--color-secondary)', fontWeight: 600, minWidth: 0, px: 1 }}
        >
          {t('purchases.form.expiryShort')}
        </Button>
      )}
      <input
        ref={input}
        type="date"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        tabIndex={-1}
        aria-hidden
        style={{ position: 'absolute', left: 0, bottom: 0, width: 1, height: 1, opacity: 0, pointerEvents: 'none' }}
      />
    </Box>
  )
}

const hasErrors = (errors: Errors) =>
  Boolean(errors.supplier || errors.date || errors.lines) || Object.values(errors.byProduct).some((line) => line.quantity || line.total)

/** Registers a purchase in two steps: the form, then a summary to confirm before the stock changes. */
export const PurchaseFormModal = ({ suppliers, onClose, onSaved, fromRegister = false }: PurchaseFormModalProps) => {
  const { t } = useTranslation()
  const [products, setProducts] = useState<Product[]>([])
  const [loadingProducts, setLoadingProducts] = useState(true)
  const [supplierId, setSupplierId] = useState('')
  const [date, setDate] = useState(todayDay())
  const [note, setNote] = useState('')
  const [lines, setLines] = useState<Line[]>([])
  const [search, setSearch] = useState('')
  const [errors, setErrors] = useState<Errors>(NO_ERRORS)
  const [confirming, setConfirming] = useState(false)
  const [saving, setSaving] = useState(false)
  // Unknown (null) until the store's register is read; "Efectivo de la caja" needs it open.
  const [registerOpen, setRegisterOpen] = useState<boolean | null>(fromRegister ? true : null)
  const [paidWith, setPaidWith] = useState<PurchasePaidWith>(fromRegister ? 'CASH' : 'OUTSIDE')

  useEffect(() => {
    let active = true
    shiftService
      .active()
      .then(({ shift }) => {
        if (!active) return
        setRegisterOpen(Boolean(shift))
        // Chosen by default when it can be; never left on a closed register.
        setPaidWith((current) => (shift ? (current === 'OUTSIDE' ? 'CASH' : current) : 'OUTSIDE'))
      })
      .catch(() => active && setRegisterOpen(false))
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    let active = true
    productService
      .all()
      .then((rows) => active && setProducts(rows))
      .catch(() => active && toast.error(t('purchases.form.loadProductsError')))
      .finally(() => active && setLoadingProducts(false))
    return () => {
      active = false
    }
  }, [t])

  const totalCents = lines.reduce((acc, line) => acc + lineTotalCents(line), 0)
  const supplier = suppliers.find((row) => String(row.id) === supplierId)

  const addLine = (product: Product) => {
    setLines((prev) => [...prev, { product, quantity: '', total: undefined, expiry: '' }])
    setErrors((prev) => ({ ...prev, lines: undefined }))
  }

  const updateLine = (productId: number, change: Partial<Line>) => {
    setLines((prev) => prev.map((line) => (line.product.id === productId ? { ...line, ...change } : line)))
    const field = 'quantity' in change ? 'quantity' : 'total' in change ? 'total' : null
    if (field) {
      setErrors((prev) => ({ ...prev, byProduct: { ...prev.byProduct, [productId]: { ...prev.byProduct[productId], [field]: undefined } } }))
    }
  }

  const removeLine = (productId: number) => setLines((prev) => prev.filter((line) => line.product.id !== productId))

  const validate = (): Errors => {
    const next: Errors = { byProduct: {} }
    if (!supplierId) next.supplier = t('purchases.form.supplierRequired')
    if (!date) next.date = t('purchases.form.dateRequired')
    else if (date > todayDay()) next.date = t('purchases.form.dateFuture')
    if (lines.length === 0) next.lines = t('purchases.form.linesRequired')
    for (const line of lines) {
      const lineErrors: LineErrors = {}
      if (!Number(line.quantity)) lineErrors.quantity = t('purchases.form.quantityRequired')
      if (!line.total) lineErrors.total = t('purchases.form.totalRequired')
      if (lineErrors.quantity || lineErrors.total) next.byProduct[line.product.id] = lineErrors
    }
    return next
  }

  const handleReview = (event: FormEvent) => {
    event.preventDefault()
    const found = validate()
    setErrors(found)
    if (!hasErrors(found)) setConfirming(true)
  }

  const handleSave = async () => {
    const body: CreatePurchaseRequest = {
      supplier_id: Number(supplierId),
      purchase_date: date,
      note: note.trim() || null,
      paid_with: paidWith,
      items: lines.map((line) => ({
        product_id: line.product.id,
        quantity: Number(line.quantity),
        total: line.total ?? 0,
        expiry_date: line.expiry || null,
      })),
    }
    setSaving(true)
    try {
      await purchaseService.create(body)
      toast.success(t('purchases.form.created'))
      onSaved()
      onClose()
    } catch (error) {
      const fields = (error as { response?: { data?: { errors?: Record<string, string[]> } } })?.response?.data?.errors ?? {}
      setConfirming(false)
      if (errorCode(error) === 'REGISTER_CLOSED') {
        setRegisterOpen(false)
        setPaidWith('OUTSIDE')
        toast.error(t('purchases.form.registerClosed'))
      } else if (errorStatus(error) !== 422) toast.error(t('purchases.form.createError'))
      else if (fields.supplier_id) setErrors({ ...NO_ERRORS, supplier: t('purchases.form.supplierUnavailable') })
      else if (fields.purchase_date) setErrors({ ...NO_ERRORS, date: t('purchases.form.dateFuture') })
      else if (fields.items) toast.error(t('purchases.form.productUnavailable'))
      else toast.error(t('purchases.form.createError'))
    } finally {
      setSaving(false)
    }
  }

  const summary = new Intl.ListFormat('es', { type: 'conjunction' }).format(
    lines.map((line, index) =>
      t(index === 0 ? 'purchases.form.summaryFirst' : 'purchases.form.summaryNext', { count: Number(line.quantity), name: line.product.name })
    )
  )

  const close = saving ? () => undefined : onClose

  if (confirming) {
    return (
      <ModalStandard isOpen onClose={close} title={t('purchases.form.confirmTitle')} width={520}>
        <Stack spacing={2}>
          <Typography>
            {t('purchases.form.summary', { products: summary })}{' '}
            <strong>{t('purchases.form.summaryTotal', { total: formatMoney(fromCents(totalCents)) })}</strong>
          </Typography>
          <Typography variant="body2" sx={{ color: 'var(--color-secondary)' }}>
            {supplier?.name} · {formatDay(date)} · {t(`purchases.paidWith.${paidWith}`)}
          </Typography>
          <Stack direction="row" spacing={1.5} justifyContent="flex-end">
            <Button variant="outlined" onClick={() => setConfirming(false)} disabled={saving} sx={{ ...secondaryOutlinedBtnSx, ...halfOnMobileSx }}>
              {t('purchases.form.back')}
            </Button>
            <Button variant="contained" onClick={handleSave} disabled={saving} sx={{ ...brandFilledBtnSx, ...halfOnMobileSx }}>
              {t('purchases.form.confirm')}
            </Button>
          </Stack>
        </Stack>
      </ModalStandard>
    )
  }

  const available = products.filter((product) => !lines.some((line) => line.product.id === product.id))

  const footer = (
    <Stack spacing={1.5}>
      <Stack direction="row" justifyContent="space-between" alignItems="baseline">
        <Typography fontWeight={700} sx={{ color: 'var(--color-secondary)' }}>
          {t('purchases.form.purchaseTotal')}
        </Typography>
        <Typography variant="h6" fontWeight={800}>
          {formatMoney(fromCents(totalCents))}
        </Typography>
      </Stack>
      <Stack direction="row" spacing={1.5} justifyContent="flex-end">
        <Button variant="outlined" onClick={onClose} sx={{ ...secondaryOutlinedBtnSx, ...halfOnMobileSx }}>
          {t('cashRegister.cancel')}
        </Button>
        <Button type="submit" form={FORM_ID} variant="contained" sx={{ ...brandFilledBtnSx, ...halfOnMobileSx }}>
          {t('purchases.form.review')}
        </Button>
      </Stack>
    </Stack>
  )

  return (
    <ModalStandard isOpen onClose={close} title={t('purchases.form.title')} width={720} fullScreenOnMobile footer={footer}>
      <form id={FORM_ID} onSubmit={handleReview} noValidate>
        <Stack spacing={1.5} sx={{ pt: 1 }}>
          <TextField
            select
            size="small"
            label={t('purchases.form.supplier')}
            value={supplierId}
            onChange={(e) => {
              setSupplierId(e.target.value)
              setErrors((prev) => ({ ...prev, supplier: undefined }))
            }}
            error={Boolean(errors.supplier)}
            helperText={errors.supplier ?? (suppliers.length === 0 ? t('purchases.form.noSuppliers') : undefined)}
            fullWidth
          >
            {suppliers.map((row) => (
              <MenuItem key={row.id} value={String(row.id)}>
                {row.name}
              </MenuItem>
            ))}
          </TextField>
          <Stack direction="row" spacing={1.5}>
            <TextField
              type="date"
              size="small"
              label={t('purchases.form.date')}
              value={date}
              onChange={(e) => {
                setDate(e.target.value)
                setErrors((prev) => ({ ...prev, date: undefined }))
              }}
              error={Boolean(errors.date)}
              helperText={errors.date}
              slotProps={{ inputLabel: { shrink: true }, htmlInput: { max: todayDay() } }}
              sx={{ flex: 1, minWidth: 0 }}
            />
            <TextField
              size="small"
              label={t('purchases.form.note')}
              placeholder={t('purchases.form.notePlaceholder')}
              value={note}
              onChange={(e) => setNote(e.target.value.slice(0, MAX_NOTE))}
              slotProps={{ inputLabel: { shrink: true } }}
              sx={{ flex: 1, minWidth: 0 }}
            />
          </Stack>

          <Box>
            <Typography variant="body2" fontWeight={700} sx={{ mb: 0.5 }}>
              {t('purchases.paidWith.label')}
            </Typography>
            <ToggleButtonGroup
              exclusive
              size="small"
              fullWidth
              value={paidWith}
              onChange={(_, value: PurchasePaidWith | null) => value && setPaidWith(value)}
              sx={paidWithButtonsSx}
              aria-label={t('purchases.paidWith.label')}
            >
              <ToggleButton value="CASH" disabled={!registerOpen}>
                {t('purchases.paidWith.CASH')}
              </ToggleButton>
              <ToggleButton value="QR" disabled={!registerOpen}>
                {t('purchases.paidWith.QR')}
              </ToggleButton>
              <ToggleButton value="OUTSIDE">{t('purchases.paidWith.OUTSIDE')}</ToggleButton>
            </ToggleButtonGroup>
            {registerOpen === false && (
              <Typography variant="caption" component="p" sx={{ color: 'var(--color-secondary)', mt: 0.5 }}>
                {t('purchases.paidWith.openRegister')}
              </Typography>
            )}
          </Box>

          <Autocomplete
            size="small"
            options={available}
            loading={loadingProducts}
            value={null}
            inputValue={search}
            onInputChange={(_, value, reason) => reason !== 'reset' && setSearch(value)}
            onChange={(_, product) => {
              setSearch('')
              if (product) addLine(product)
            }}
            getOptionLabel={(option) => option.name}
            getOptionKey={(option) => option.id}
            noOptionsText={t('purchases.form.noProducts')}
            loadingText={t('cashRegister.loading')}
            renderInput={(params) => (
              <TextField
                {...params}
                label={t('purchases.form.addProduct')}
                placeholder={t('purchases.form.addProductPlaceholder')}
                error={Boolean(errors.lines)}
                helperText={errors.lines}
              />
            )}
          />

          {lines.length > 0 && (
            <Box>
              {lines.map((line) => {
                const lineErrors = errors.byProduct[line.product.id] ?? {}
                const cost = unitCost(line)
                return (
                  <Box key={line.product.id} sx={{ py: 1, '& + &': { borderTop: '1px solid var(--color-line)' } }}>
                    <Stack direction="row" alignItems="center" spacing={0.5} sx={{ mb: 0.75 }}>
                      <Typography fontWeight={700} sx={{ minWidth: 0, flex: 1, overflowWrap: 'anywhere' }}>
                        {line.product.name}
                      </Typography>
                      <ExpiryChip value={line.expiry} onChange={(expiry) => updateLine(line.product.id, { expiry })} />
                      <Tooltip title={t('purchases.form.remove')}>
                        <IconButton size="small" onClick={() => removeLine(line.product.id)} aria-label={t('purchases.form.remove')}>
                          <DeleteOutlineIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Stack>
                    <Stack direction="row" spacing={1.5}>
                      <TextField
                        size="small"
                        placeholder={t('purchases.form.quantity')}
                        value={line.quantity}
                        onChange={(e) => UNITS_PATTERN.test(e.target.value) && updateLine(line.product.id, { quantity: e.target.value })}
                        error={Boolean(lineErrors.quantity)}
                        helperText={lineErrors.quantity}
                        slotProps={{
                          htmlInput: { inputMode: 'numeric', 'aria-label': t('purchases.form.quantity') },
                          input: {
                            endAdornment: line.quantity ? (
                              <InputAdornment position="end">{t('purchases.form.unitsShort')}</InputAdornment>
                            ) : undefined,
                          },
                        }}
                        sx={{ flex: 1, minWidth: 0 }}
                      />
                      <Box sx={{ flex: 1.3, minWidth: 0 }}>
                        <CurrencyInput
                          size="small"
                          placeholder={t('purchases.form.total')}
                          value={line.total}
                          onChange={(value) => updateLine(line.product.id, { total: value })}
                          error={lineErrors.total}
                          helperText={cost !== null ? t('purchases.form.unitCost', { amount: formatMoney(cost) }) : undefined}
                        />
                      </Box>
                    </Stack>
                  </Box>
                )
              })}
            </Box>
          )}
        </Stack>
      </form>
    </ModalStandard>
  )
}
