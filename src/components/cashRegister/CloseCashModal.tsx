import { useState, type FormEvent, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'react-toastify'
import { useShallow } from 'zustand/shallow'
import { Alert, Box, Button, Stack, TextField, Typography } from '@mui/material'
import type { Shift } from '../../models/shift'
import { useShiftStore } from '../../store/shift'
import { shiftService } from '../../services/shift.service'
import { formatMoney, fromCents, toCents } from '../../utils/money'
import { formatDateTime } from '../../utils/date'
import { errorStatus } from '../../utils/apiError'
import { brandFilledBtnSx, halfOnMobileSx, secondaryOutlinedBtnSx } from '../../constants/styleComponents'
import { ModalStandard } from '../shared/ModalStandard'
import { ConfirmDialog } from '../shared/ConfirmDialog'
import { CurrencyInput } from '../shared/form/CurrencyInput'
import { usePaymentMethodName } from './usePaymentMethodName'
import { ProfitLines, SummaryLine } from './ProfitLines'

const FORM_ID = 'close-cash-form'

const differenceColor = (diff: number | null) =>
  diff === null || diff === 0 ? 'var(--color-secondary)' : diff > 0 ? 'var(--color-success-text)' : 'var(--color-error-text)'

const sectionSx = { p: 1.5, borderRadius: 3, border: '1px solid var(--color-line)', backgroundColor: 'var(--color-raised)' }

const SectionTitle = ({ children }: { children: ReactNode }) => (
  <Typography component="h3" fontWeight={800} sx={{ fontSize: '0.95rem', mb: 1 }}>
    {children}
  </Typography>
)

interface CloseCashModalProps {
  /** Read fresh before opening: totals and, for ADMIN, the shift's profit. */
  shift: Shift
  onClose: () => void
}

/**
 * "Cerrar caja" (ADMIN): 1. count the money of each method against what is expected;
 * 2. the shift's sales and profit, per seller, and how the expected money adds up.
 * The total difference and the buttons stay at the bottom; full screen on phones.
 */
export const CloseCashModal = ({ shift, onClose }: CloseCashModalProps) => {
  const { t } = useTranslation()
  const methodName = usePaymentMethodName()
  const [setShift, setLastClosedShift, refresh] = useShiftStore(useShallow((state) => [state.setShift, state.setLastClosedShift, state.refresh]))
  const [amounts, setAmounts] = useState<Record<string, number | undefined>>({})
  const [closingNotes, setClosingNotes] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [saving, setSaving] = useState(false)

  const totals = shift.totals
  const methods = totals?.by_method ?? []
  const missing = methods.filter((method) => amounts[method.payment_method_code] === undefined)
  const counted = fromCents(methods.reduce((acc, method) => acc + toCents(amounts[method.payment_method_code] ?? 0), 0))
  const totalDifference = missing.length === methods.length ? null : fromCents(toCents(counted) - toCents(totals?.expected ?? 0))
  // Only the cash carries over to the next shift.
  const nextCash = amounts.CASH

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    setSubmitted(true)
    if (missing.length === 0) setConfirming(true)
  }

  const handleConfirm = async () => {
    if (saving) return
    setSaving(true)
    try {
      const closed = await shiftService.close(
        shift.id,
        methods.map((method) => ({ payment_method_code: method.payment_method_code, physical_amount: amounts[method.payment_method_code] ?? 0 })),
        closingNotes.trim()
      )
      toast.success(t('cashRegister.close.success'))
      setLastClosedShift({ ...closed, user: shift.user })
      setShift(null)
    } catch (error) {
      const status = errorStatus(error)
      toast.error(t(status === 422 ? 'cashRegister.close.stale' : 'cashRegister.close.error'))
      setConfirming(false)
      if (status === 422 || status === 403 || status === 404) {
        void refresh()
        onClose()
      }
    } finally {
      setSaving(false)
    }
  }

  const footer = (
    <Stack spacing={1.25}>
      <Box className="flex items-baseline justify-between">
        <Typography fontWeight={700}>{t('cashRegister.close.totalDifference')}</Typography>
        <Typography fontWeight={800} sx={{ fontSize: '1.1rem', color: differenceColor(totalDifference) }}>
          {totalDifference === null ? '—' : formatMoney(totalDifference)}
        </Typography>
      </Box>
      <Stack direction="row" justifyContent="flex-end" spacing={1}>
        <Button variant="outlined" onClick={onClose} disabled={saving} sx={{ ...secondaryOutlinedBtnSx, ...halfOnMobileSx }}>
          {t('cashRegister.cancel')}
        </Button>
        <Button type="submit" form={FORM_ID} variant="contained" disabled={saving} sx={{ ...brandFilledBtnSx, ...halfOnMobileSx }}>
          {t('cashRegister.close.submit')}
        </Button>
      </Stack>
    </Stack>
  )

  return (
    <>
      <ModalStandard isOpen onClose={onClose} title={t('cashRegister.close.title')} width={640} fullScreenOnMobile footer={footer}>
        <form id={FORM_ID} onSubmit={handleSubmit} noValidate>
          <Stack spacing={1.5}>
            <Typography variant="body2" sx={{ color: 'var(--color-secondary)' }}>
              {t('cashRegister.close.openedBy', { date: formatDateTime(shift.start_datetime), name: shift.user?.name ?? '—' })}
            </Typography>

            <Box sx={sectionSx}>
              <SectionTitle>{t('cashRegister.close.countTitle')}</SectionTitle>
              <Stack spacing={1.25}>
                {methods.map((method) => {
                  const code = method.payment_method_code
                  const value = amounts[code]
                  const diff = value === undefined ? null : fromCents(toCents(value) - toCents(method.expected))
                  return (
                    <Box key={code} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-center gap-x-3 gap-y-1">
                      <Box className="min-w-0">
                        <Typography fontWeight={700} sx={{ fontSize: '0.95rem' }}>
                          {methodName(code)}
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'var(--color-secondary)' }}>
                          {t('cashRegister.close.expectedAmount', { amount: formatMoney(method.expected) })}
                        </Typography>
                      </Box>
                      <CurrencyInput
                        label={t('cashRegister.close.counted')}
                        required
                        value={value}
                        onChange={(next) => setAmounts((prev) => ({ ...prev, [code]: next }))}
                        error={submitted && value === undefined ? t('cashRegister.close.countRequired') : undefined}
                        disabled={saving}
                      />
                      {diff !== null && (
                        <Typography variant="caption" fontWeight={700} sx={{ gridColumn: '2', color: differenceColor(diff) }}>
                          {diff === 0
                            ? t('cashRegister.close.balanced')
                            : t(diff < 0 ? 'cashRegister.close.missing' : 'cashRegister.close.extra', { amount: formatMoney(Math.abs(diff)) })}
                        </Typography>
                      )}
                    </Box>
                  )
                })}
                <TextField
                  label={t('cashRegister.close.note')}
                  fullWidth
                  value={closingNotes}
                  onChange={(event) => setClosingNotes(event.target.value)}
                  placeholder={t('cashRegister.close.notePlaceholder')}
                  slotProps={{ htmlInput: { maxLength: 500 } }}
                  disabled={saving}
                />
              </Stack>
            </Box>

            <Box sx={sectionSx}>
              <SectionTitle>{t('cashRegister.close.summaryTitle')}</SectionTitle>
              {shift.profit && <ProfitLines profit={shift.profit} />}

              {totals && (
                <Box sx={{ mt: 1, pt: 1, borderTop: '1px solid var(--color-line)' }}>
                  <SummaryLine label={t('cashRegister.close.initial')} value={formatMoney(totals.initial)} />
                  <SummaryLine label={t('cashRegister.close.plusSales')} value={formatMoney(totals.sales)} />
                  {totals.purchases > 0 && <SummaryLine label={t('cashRegister.close.minusPurchases')} value={formatMoney(totals.purchases)} />}
                  <SummaryLine label={t('cashRegister.close.minusExpenses')} value={formatMoney(totals.expenses)} />
                  {totals.refunds > 0 && <SummaryLine label={t('cashRegister.close.minusRefunds')} value={formatMoney(totals.refunds)} />}
                  <SummaryLine label={t('cashRegister.close.expectedMoney')} value={formatMoney(totals.expected)} strong />
                </Box>
              )}
            </Box>

            {nextCash !== undefined && <Alert severity="info">{t('cashRegister.close.nextShift', { amount: formatMoney(nextCash) })}</Alert>}
          </Stack>
        </form>
      </ModalStandard>

      <ConfirmDialog
        open={confirming}
        title={t('cashRegister.confirm')}
        message={t('cashRegister.close.confirm')}
        tone="brand"
        loading={saving}
        onClose={() => setConfirming(false)}
        onConfirm={handleConfirm}
      />
    </>
  )
}
