import { useState, type ReactElement, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'react-toastify'
import { useShallow } from 'zustand/shallow'
import { Box, Button, Divider, Paper, Stack, TextField, Typography } from '@mui/material'
import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined'
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong'
import TrendingUpOutlinedIcon from '@mui/icons-material/TrendingUpOutlined'
import TrendingDownOutlinedIcon from '@mui/icons-material/TrendingDownOutlined'
import type { Shift } from '../../models/shift'
import { useShiftStore } from '../../store/shift'
import { shiftService } from '../../services/shift.service'
import { formatMoney, fromCents, toCents } from '../../utils/money'
import { errorStatus } from '../../utils/apiError'
import { brandFilledBtnSx, secondaryOutlinedBtnSx } from '../../constants/styleComponents'
import { ModalStandard } from '../shared/ModalStandard'
import { ConfirmDialog } from '../shared/ConfirmDialog'
import { CurrencyInput } from '../shared/form/CurrencyInput'
import { PaymentMethodIcon } from '../shared/PaymentMethodIcon'
import { usePaymentMethodName } from './usePaymentMethodName'

const SummaryCard = ({ label, value, icon, negative = false }: { label: string; value: number; icon: ReactElement; negative?: boolean }) => {
  const accent = negative ? 'var(--color-error-text)' : 'var(--color-success-text)'
  return (
    <Box
      sx={{
        p: 1,
        borderRadius: 2,
        border: `1px solid color-mix(in srgb, ${accent} 30%, transparent)`,
        backgroundColor: `color-mix(in srgb, ${accent} 8%, var(--color-surface))`,
      }}
    >
      <Stack direction="row" alignItems="center" spacing={1}>
        <Box
          sx={{
            width: 28,
            height: 28,
            borderRadius: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            color: accent,
            backgroundColor: `color-mix(in srgb, ${accent} 15%, transparent)`,
          }}
        >
          {icon}
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="caption" display="block" lineHeight={1.1} noWrap sx={{ color: 'var(--color-secondary)' }}>
            {label}
          </Typography>
          <Typography fontWeight={700} fontSize="0.9rem" lineHeight={1.3} noWrap sx={{ color: accent }}>
            {formatMoney(value)}
          </Typography>
        </Box>
      </Stack>
    </Box>
  )
}

interface CloseCashModalProps {
  shift: Shift
  onClose: () => void
}

/**
 * "Cierre de caja": totals at the top (expected, declared, difference) and one card per
 * payment method with what it started with, sold and spent, the counted amount and a note.
 * A confirmation comes before closing; then the closing summary replaces the till.
 */
export const CloseCashModal = ({ shift, onClose }: CloseCashModalProps) => {
  const { t } = useTranslation()
  const methodName = usePaymentMethodName()
  const [setShift, setLastClosedShift, refresh] = useShiftStore(useShallow((state) => [state.setShift, state.setLastClosedShift, state.refresh]))
  const [amounts, setAmounts] = useState<Record<string, number | undefined>>({})
  const [notes, setNotes] = useState<Record<string, string>>({})
  const [closingNotes, setClosingNotes] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [saving, setSaving] = useState(false)

  const methods = shift.totals?.by_method ?? []
  const totalExpected = shift.totals?.expected ?? 0
  const totalDeclared = fromCents(methods.reduce((acc, method) => acc + toCents(amounts[method.payment_method_code] ?? 0), 0))
  const totalDifference = fromCents(toCents(totalDeclared) - toCents(totalExpected))
  const missing = methods.filter((method) => amounts[method.payment_method_code] === undefined)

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
        methods.map((method) => ({
          payment_method_code: method.payment_method_code,
          physical_amount: amounts[method.payment_method_code] ?? 0,
          adjustment_reason: notes[method.payment_method_code]?.trim() || undefined,
        })),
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

  return (
    <>
      <ModalStandard isOpen onClose={onClose} title={t('cashRegister.close.title')} width={820} padding={3}>
        <form onSubmit={handleSubmit} noValidate>
          <Stack spacing={1.5}>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' }, gap: 1 }}>
              <SummaryCard
                label={t('cashRegister.close.totalExpected')}
                value={totalExpected}
                icon={<AccountBalanceWalletOutlinedIcon fontSize="small" />}
              />
              <SummaryCard label={t('cashRegister.close.totalDeclared')} value={totalDeclared} icon={<ReceiptLongIcon fontSize="small" />} />
              <SummaryCard
                label={t('cashRegister.close.difference')}
                value={totalDifference}
                negative={totalDifference < 0}
                icon={totalDifference < 0 ? <TrendingDownOutlinedIcon fontSize="small" /> : <TrendingUpOutlinedIcon fontSize="small" />}
              />
            </Box>

            <Divider sx={{ borderColor: 'var(--color-line)' }} />

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1 }}>
              {methods.map((method) => {
                const code = method.payment_method_code
                const counted = amounts[code]
                const diff = counted === undefined ? null : fromCents(toCents(counted) - toCents(method.expected))
                const diffColor =
                  diff === null || diff === 0 ? 'var(--color-secondary)' : diff > 0 ? 'var(--color-success-text)' : 'var(--color-error-text)'
                const diffBg =
                  diff === null || diff === 0
                    ? 'var(--color-overlay)'
                    : diff > 0
                      ? 'var(--color-success-soft)'
                      : 'color-mix(in srgb, var(--color-error-text) 10%, transparent)'

                return (
                  <Paper
                    key={code}
                    variant="outlined"
                    sx={{
                      p: 1.5,
                      borderRadius: 2,
                      bgcolor: 'var(--color-raised)',
                      borderColor: 'var(--color-line)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 1.25,
                    }}
                  >
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <Box
                        sx={{
                          width: 28,
                          height: 28,
                          borderRadius: 1,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          bgcolor: 'var(--color-overlay)',
                          border: '1px solid var(--color-line)',
                          color: 'var(--color-default)',
                          flexShrink: 0,
                        }}
                      >
                        <PaymentMethodIcon code={code} fontSize="small" />
                      </Box>
                      <Typography fontWeight={700} fontSize="0.88rem">
                        {methodName(code)}
                      </Typography>
                    </Stack>

                    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 1.5 }}>
                      {[
                        { label: t('cashRegister.close.initial'), value: method.initial },
                        { label: t('cashRegister.close.sales'), value: method.sales },
                        { label: t('cashRegister.close.expenses'), value: method.expenses + method.refunds },
                      ].map(({ label, value }) => (
                        <Box key={label} sx={{ minWidth: 0 }}>
                          <Typography
                            variant="caption"
                            fontWeight={600}
                            display="block"
                            lineHeight={1.3}
                            noWrap
                            sx={{ color: 'var(--color-secondary)' }}
                          >
                            {label}
                          </Typography>
                          <Typography variant="body2">{formatMoney(value)}</Typography>
                        </Box>
                      ))}
                    </Box>

                    <CurrencyInput
                      label={t('cashRegister.close.counted')}
                      required
                      value={counted}
                      onChange={(value) => setAmounts((prev) => ({ ...prev, [code]: value }))}
                      error={submitted && counted === undefined ? t('cashRegister.close.countRequired') : undefined}
                    />

                    <TextField
                      label={t('cashRegister.close.note')}
                      size="small"
                      fullWidth
                      multiline
                      rows={2}
                      value={notes[code] ?? ''}
                      onChange={(event) => setNotes((prev) => ({ ...prev, [code]: event.target.value }))}
                      placeholder={t('cashRegister.close.notePlaceholder')}
                      slotProps={{ htmlInput: { maxLength: 255 } }}
                    />

                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 1.5,
                        px: 1.25,
                        py: 0.75,
                        borderRadius: 1.5,
                        bgcolor: diffBg,
                        mt: 'auto',
                      }}
                    >
                      <Box sx={{ minWidth: 0 }}>
                        <Typography variant="caption" display="block" lineHeight={1.3} sx={{ color: 'var(--color-secondary)' }}>
                          {t('cashRegister.close.expected')}
                        </Typography>
                        <Typography variant="body2" fontWeight={700}>
                          {formatMoney(method.expected)}
                        </Typography>
                      </Box>
                      <Box sx={{ minWidth: 0, textAlign: 'right' }}>
                        <Typography variant="caption" display="block" lineHeight={1.3} sx={{ color: 'var(--color-secondary)' }}>
                          {t('cashRegister.close.difference')}
                        </Typography>
                        <Typography variant="body2" fontWeight={700} sx={{ color: diffColor }}>
                          {diff === null ? '—' : formatMoney(diff)}
                        </Typography>
                      </Box>
                    </Box>
                  </Paper>
                )
              })}
            </Box>

            <TextField
              label={t('cashRegister.close.closingNotes')}
              fullWidth
              multiline
              rows={2}
              value={closingNotes}
              onChange={(event) => setClosingNotes(event.target.value)}
              placeholder={t('cashRegister.close.closingNotesPlaceholder')}
              slotProps={{ htmlInput: { maxLength: 500 } }}
            />

            <Stack direction="row" justifyContent="flex-end" spacing={1}>
              <Button variant="outlined" onClick={onClose} disabled={saving} sx={secondaryOutlinedBtnSx}>
                {t('cashRegister.cancel')}
              </Button>
              <Button variant="contained" type="submit" disabled={saving} sx={brandFilledBtnSx}>
                {t('cashRegister.close.submit')}
              </Button>
            </Stack>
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
