import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'react-toastify'
import { useShallow } from 'zustand/shallow'
import { Box, Button, Divider, MenuItem, Stack, Tab, Tabs, TextField, Typography } from '@mui/material'
import UndoIcon from '@mui/icons-material/Undo'
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined'
import type { Sale } from '../../models/sale'
import type { ShiftExpense } from '../../models/shift'
import type { Supplier } from '../../models/supplier'
import { supplierService } from '../../services/supplier.service'
import { PurchaseFormModal } from '../purchases/PurchaseFormModal'
import { useShiftStore } from '../../store/shift'
import { shiftService } from '../../services/shift.service'
import { formatMoney, toCents } from '../../utils/money'
import { formatDateTime, formatTime } from '../../utils/date'
import { errorStatus } from '../../utils/apiError'
import { brandFilledBtnSx, outlinedActionBtnSx, outlinedToneBtnSx, underlineTabsSx } from '../../constants/styleComponents'
import { ModalStandard } from '../shared/ModalStandard'
import { ConfirmDialog } from '../shared/ConfirmDialog'
import { CurrencyInput } from '../shared/form/CurrencyInput'
import { PaymentMethodIcon } from '../shared/PaymentMethodIcon'
import { DeleteActionIcon } from '../shared/ActionIcon'
import { TruncatedText } from '../shared/TruncatedText'
import { useSessionUser } from '../../hooks/useSessionUser'
import { usePaymentMethodName } from './usePaymentMethodName'

type Mode = 'common' | 'refund'

interface RegisterExpenseModalProps {
  shiftId: number
  expenses: ShiftExpense[]
  total: number
  loadingExpenses: boolean
  pendingRefunds: Sale[]
  /** Opens directly on the refund tab with this sale chosen. */
  initialRefundSale?: Sale | null
  onClose: () => void
}

const refundSaveBtnSx = outlinedToneBtnSx('refund', { ...outlinedActionBtnSx, minHeight: 56, width: '100%' })

/** "Registrar gasto": a common expense or the refund of a sale voided after its shift closed. */
export const RegisterExpenseModal = ({
  shiftId,
  expenses,
  total,
  loadingExpenses,
  pendingRefunds,
  initialRefundSale = null,
  onClose,
}: RegisterExpenseModalProps) => {
  const { t } = useTranslation()
  const methodName = usePaymentMethodName()
  const session = useSessionUser()
  const [paymentMethods, refresh] = useShiftStore(useShallow((state) => [state.paymentMethods, state.refresh]))
  const [mode, setMode] = useState<Mode>(initialRefundSale ? 'refund' : 'common')
  const [refundSaleId, setRefundSaleId] = useState<number | ''>(initialRefundSale?.id ?? '')
  const [amount, setAmount] = useState<number | undefined>(initialRefundSale?.total_amount)
  const [description, setDescription] = useState('')
  const [method, setMethod] = useState(initialRefundSale?.payment_method_code ?? 'CASH')
  const [errors, setErrors] = useState<{ amount?: string; description?: string; sale?: string }>({})
  const [submitting, setSubmitting] = useState(false)
  const [toDelete, setToDelete] = useState<ShiftExpense | null>(null)
  const [deleting, setDeleting] = useState(false)
  // Active suppliers while the purchase form is open on top of this modal.
  const [buyingFrom, setBuyingFrom] = useState<Supplier[] | null>(null)
  const [loadingSuppliers, setLoadingSuppliers] = useState(false)

  const openPurchase = async () => {
    setLoadingSuppliers(true)
    try {
      setBuyingFrom(await supplierService.all())
    } catch {
      toast.error(t('purchases.loadSuppliersError'))
    } finally {
      setLoadingSuppliers(false)
    }
  }

  const refundSale = pendingRefunds.find((sale) => sale.id === refundSaleId) ?? (initialRefundSale?.id === refundSaleId ? initialRefundSale : null)
  const isRefund = mode === 'refund'

  const changeMode = (next: Mode) => {
    setMode(next)
    setErrors({})
    setAmount(undefined)
    setRefundSaleId('')
  }

  const selectRefundSale = (id: number) => {
    setRefundSaleId(id)
    const sale = pendingRefunds.find((item) => item.id === id)
    if (sale) {
      setAmount(sale.total_amount)
      setMethod(sale.payment_method_code)
    }
    setErrors((prev) => ({ ...prev, sale: undefined, amount: undefined }))
  }

  const validate = () => {
    const next: typeof errors = {}
    if (amount === undefined || amount <= 0) next.amount = t('cashRegister.expense.amountRequired')
    if (isRefund) {
      if (!refundSale) next.sale = t('cashRegister.expense.saleRequired')
      else if (amount !== undefined && toCents(amount) > toCents(refundSale.total_amount)) {
        next.amount = t('cashRegister.expense.refundTooHigh', { total: formatMoney(refundSale.total_amount) })
      }
    } else if (!description.trim()) {
      next.description = t('cashRegister.expense.descriptionRequired')
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const submit = async () => {
    if (submitting || !validate()) return
    setSubmitting(true)
    try {
      await shiftService.addExpense(shiftId, {
        payment_method_code: method,
        amount: amount ?? 0,
        ...(isRefund ? { sale_void_id: refundSale?.void?.id ?? undefined } : { description: description.trim() }),
      })
      toast.success(t(isRefund ? 'cashRegister.expense.refundSuccess' : 'cashRegister.expense.success'))
      setAmount(undefined)
      setDescription('')
      setRefundSaleId('')
    } catch (error) {
      toast.error(t(errorStatus(error) === 409 ? 'cashRegister.expense.alreadyRefunded' : 'cashRegister.expense.error'))
    } finally {
      setSubmitting(false)
      void refresh()
    }
  }

  const confirmDelete = async () => {
    if (!toDelete) return
    setDeleting(true)
    try {
      await shiftService.deleteExpense(shiftId, toDelete.id)
      toast.success(t('cashRegister.expense.deleted'))
    } catch {
      toast.error(t('cashRegister.expense.deleteError'))
    } finally {
      setDeleting(false)
      setToDelete(null)
      void refresh()
    }
  }

  if (buyingFrom) {
    return <PurchaseFormModal suppliers={buyingFrom} fromRegister onClose={() => setBuyingFrom(null)} onSaved={() => void refresh()} />
  }

  return (
    <>
      <ModalStandard isOpen onClose={onClose} title={t('cashRegister.expense.title')} width={620}>
        <Typography variant="body2" sx={{ color: 'var(--color-secondary)', textAlign: 'center', mt: -1, mb: 1 }}>
          {t('cashRegister.expense.subtitle')}
        </Typography>

        {session.isAdmin && (
          <Button
            variant="outlined"
            fullWidth
            startIcon={<Inventory2OutlinedIcon />}
            onClick={() => void openPurchase()}
            disabled={loadingSuppliers}
            sx={{ ...outlinedActionBtnSx, mb: 1 }}
          >
            {t('cashRegister.expense.purchase')}
          </Button>
        )}

        <Tabs value={mode} onChange={(_, value: Mode) => changeMode(value)} variant="fullWidth" sx={{ ...underlineTabsSx, mb: 1 }}>
          <Tab value="common" label={t('cashRegister.expense.common')} />
          <Tab
            value="refund"
            label={
              <span className="flex items-center gap-1.5">
                {t('cashRegister.expense.refund')}
                {pendingRefunds.length > 0 && (
                  <span className="min-w-5 rounded-full border border-warning-border bg-warning-bg px-1.5 text-xs text-warning-text">
                    {pendingRefunds.length}
                  </span>
                )}
              </span>
            }
          />
        </Tabs>

        <Stack spacing={2} sx={{ mt: 2 }}>
          {isRefund ? (
            <>
              <TextField
                select
                fullWidth
                label={t('cashRegister.expense.saleLabel')}
                value={refundSaleId}
                onChange={(event) => selectRefundSale(Number(event.target.value))}
                error={Boolean(errors.sale)}
                helperText={
                  errors.sale || (pendingRefunds.length === 0 ? t('cashRegister.expense.noPendingRefunds') : t('cashRegister.expense.refundHint'))
                }
              >
                {pendingRefunds.map((sale) => (
                  <MenuItem key={sale.id} value={sale.id}>
                    {t('cashRegister.expense.saleOption', {
                      id: sale.id,
                      total: formatMoney(sale.total_amount),
                      date: formatDateTime(sale.void?.voided_at),
                    })}
                  </MenuItem>
                ))}
              </TextField>
              <CurrencyInput
                label={t('cashRegister.expense.amount')}
                value={amount}
                onChange={(value) => {
                  setAmount(value)
                  setErrors((prev) => ({ ...prev, amount: undefined }))
                }}
                error={errors.amount}
                helperText={refundSale ? t('cashRegister.expense.maxAmount', { amount: formatMoney(refundSale.total_amount) }) : undefined}
              />
            </>
          ) : (
            <>
              <CurrencyInput
                label={t('cashRegister.expense.amount')}
                value={amount}
                onChange={(value) => {
                  setAmount(value)
                  setErrors((prev) => ({ ...prev, amount: undefined }))
                }}
                error={errors.amount}
              />
              <TextField
                fullWidth
                label={t('cashRegister.expense.description')}
                placeholder={t('cashRegister.expense.descriptionPlaceholder')}
                value={description}
                onChange={(event) => {
                  setDescription(event.target.value)
                  setErrors((prev) => ({ ...prev, description: undefined }))
                }}
                error={Boolean(errors.description)}
                helperText={errors.description}
                slotProps={{ htmlInput: { maxLength: 255 } }}
              />
            </>
          )}

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="flex-start">
            <TextField
              select
              fullWidth
              label={t('cashRegister.expense.method')}
              value={method}
              onChange={(event) => setMethod(event.target.value)}
              sx={{ flex: 1 }}
            >
              {paymentMethods.map((item) => (
                <MenuItem key={item.code} value={item.code}>
                  {item.name}
                </MenuItem>
              ))}
            </TextField>
            <Box sx={{ flex: 1, width: '100%' }}>
              <Button
                variant={isRefund ? 'outlined' : 'contained'}
                onClick={submit}
                disabled={submitting}
                fullWidth
                sx={isRefund ? refundSaveBtnSx : { ...brandFilledBtnSx, minHeight: 56 }}
              >
                {submitting ? t('cashRegister.loading') : t(isRefund ? 'cashRegister.expense.saveRefund' : 'cashRegister.expense.save')}
              </Button>
            </Box>
          </Stack>
        </Stack>

        <Divider sx={{ my: 2, borderColor: 'var(--color-line)' }} />

        <Stack direction="row" alignItems="baseline" justifyContent="space-between" sx={{ mb: 1 }}>
          <Typography fontWeight={800}>{t('cashRegister.expense.listTitle')}</Typography>
          <Typography variant="caption" sx={{ color: 'var(--color-secondary)' }}>
            {formatMoney(total)}
          </Typography>
        </Stack>
        {loadingExpenses ? (
          <Typography align="center" sx={{ py: 3, color: 'var(--color-secondary)' }}>
            {t('cashRegister.loading')}
          </Typography>
        ) : expenses.length === 0 ? (
          <Typography align="center" sx={{ py: 3, color: 'var(--color-secondary)' }}>
            {t('cashRegister.expense.empty')}
          </Typography>
        ) : (
          <Stack spacing={0.8}>
            {expenses.map((expense) => {
              const isPurchase = expense.purchase_id !== null
              const accent = expense.is_refund ? 'var(--color-accent)' : isPurchase ? 'var(--color-brand)' : 'var(--color-warning-text)'
              return (
                <Box
                  key={expense.id}
                  className="flex items-center gap-2.5"
                  sx={{
                    px: '10px',
                    py: '6px',
                    borderRadius: '12px',
                    border: `1px solid ${expense.is_refund ? 'var(--color-refund-border)' : 'var(--color-warning-border)'}`,
                    borderLeft: `4px solid ${accent}`,
                    backgroundColor: expense.is_refund ? 'var(--color-refund-soft)' : 'var(--color-warning-bg)',
                  }}
                >
                  <Box
                    sx={{
                      width: 28,
                      height: 28,
                      borderRadius: '8px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      border: '1px solid var(--color-line)',
                      backgroundColor: 'var(--color-surface)',
                      color: 'var(--color-secondary)',
                    }}
                  >
                    {expense.is_refund ? (
                      <UndoIcon fontSize="small" />
                    ) : isPurchase ? (
                      <Inventory2OutlinedIcon fontSize="small" />
                    ) : (
                      <PaymentMethodIcon code={expense.payment_method_code} fontSize="small" />
                    )}
                  </Box>
                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Typography component="div" fontWeight={600} sx={{ fontSize: '0.875rem' }}>
                      <TruncatedText text={expense.description} />
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'var(--color-secondary)' }}>
                      {expense.user && `${expense.user.name} · `}
                      {formatTime(expense.created_at)} · {methodName(expense.payment_method_code)}
                      {expense.is_refund && ` · ${t('cashRegister.expense.refundTag')}`}
                      {isPurchase && ` · ${t('cashRegister.expense.purchaseTag', { id: expense.purchase_id })}`}
                    </Typography>
                  </Box>
                  <Typography fontWeight={800} noWrap sx={{ fontSize: '0.875rem' }}>
                    −{formatMoney(expense.amount)}
                  </Typography>
                  {/* A purchase's expense goes away by voiding the purchase. */}
                  {!isPurchase && (session.isAdmin || expense.user?.id === session.id) && (
                    <DeleteActionIcon onClick={() => setToDelete(expense)} tooltip={t('cashRegister.expense.delete')} />
                  )}
                </Box>
              )
            })}
          </Stack>
        )}
      </ModalStandard>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title={t('cashRegister.expense.confirmDeleteTitle')}
        message={toDelete?.is_refund ? t('cashRegister.expense.confirmDeleteRefund') : t('cashRegister.expense.confirmDelete')}
        confirmText={t('cashRegister.expense.delete')}
        loading={deleting}
        onClose={() => setToDelete(null)}
        onConfirm={confirmDelete}
      />
    </>
  )
}
