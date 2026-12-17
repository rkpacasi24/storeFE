import { useTranslation } from 'react-i18next'
import { Box, Button, Divider, Paper, Stack, Typography } from '@mui/material'
import type { Shift } from '../../models/shift'
import { formatMoney } from '../../utils/money'
import { formatDateTime } from '../../utils/date'
import { brandFilledBtnSx } from '../../constants/styleComponents'
import { usePaymentMethodName } from './usePaymentMethodName'
import { useShiftStore } from '../../store/shift'
import { ProfitLines } from './ProfitLines'

const SummaryRow = ({ label, value, highlight = false }: { label: string; value?: string; highlight?: boolean }) => (
  <Stack
    direction="row"
    justifyContent="space-between"
    spacing={2}
    sx={{ px: 1.5, py: 1, borderRadius: 2.5, backgroundColor: highlight ? 'var(--color-error-bg)' : 'var(--color-raised)' }}
  >
    <Typography variant="body2" sx={{ color: 'var(--color-secondary)' }}>
      {label}
    </Typography>
    <Typography fontWeight={highlight ? 700 : 500} sx={{ color: highlight ? 'var(--color-error-text)' : 'var(--color-default)', textAlign: 'right' }}>
      {value}
    </Typography>
  </Stack>
)

/** "Resumen de cierre de turno": shown right after closing, until the user goes back to the till. */
export const ShiftCloseSummary = ({ shift, onDone }: { shift: Shift; onDone: () => void }) => {
  const { t } = useTranslation()
  const methodName = usePaymentMethodName()
  const paymentMethods = useShiftStore((state) => state.paymentMethods)
  // Old shifts list methods no longer in use (CARD) at 0: they are left out.
  const initialBalance = shift.initial_balance.filter(
    (item) => item.amount !== 0 || paymentMethods.some((method) => method.code === item.payment_method_code)
  )

  return (
    <div className="flex w-full justify-center p-3 sm:p-6">
      <Paper variant="outlined" sx={{ p: { xs: 2, sm: 2.5 }, width: '100%', maxWidth: 680, borderRadius: 4, borderColor: 'var(--color-line)' }}>
        <Stack spacing={2}>
          <Typography variant="h6" textAlign="center" fontWeight={800}>
            {t('cashRegister.summary.title')}
          </Typography>

          <SummaryRow label={t('cashRegister.summary.start')} value={formatDateTime(shift.start_datetime)} />
          <SummaryRow label={t('cashRegister.summary.end')} value={formatDateTime(shift.end_datetime)} />
          {initialBalance.map((item) => (
            <SummaryRow
              key={item.payment_method_code}
              label={t('cashRegister.summary.initialIn', { method: methodName(item.payment_method_code) })}
              value={formatMoney(item.amount)}
            />
          ))}
          <SummaryRow
            label={t('cashRegister.summary.totalDiscrepancy')}
            value={formatMoney(shift.total_discrepancy)}
            highlight={shift.has_discrepancy}
          />
          {shift.closing_notes && (
            <Stack spacing={0.5} sx={{ px: 1.5, py: 1, borderRadius: 2.5, backgroundColor: 'var(--color-raised)' }}>
              <Typography variant="body2" sx={{ color: 'var(--color-secondary)' }}>
                {t('cashRegister.summary.notes')}
              </Typography>
              <Typography sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{shift.closing_notes}</Typography>
            </Stack>
          )}

          {shift.profit && (
            <>
              <Divider sx={{ borderColor: 'var(--color-line)' }} />
              <Typography fontWeight={700}>{t('cashRegister.summary.profitTitle')}</Typography>
              <Box sx={{ px: 1.5 }}>
                <ProfitLines profit={shift.profit} />
              </Box>
            </>
          )}

          <Divider sx={{ borderColor: 'var(--color-line)' }} />
          <Typography fontWeight={700}>{t('cashRegister.summary.byMethod')}</Typography>

          {(shift.reconciliations ?? []).map((row) => (
            <Paper
              key={row.payment_method_code}
              variant="outlined"
              sx={{ p: 1.5, borderRadius: 3, borderColor: 'var(--color-line)', backgroundColor: 'var(--color-raised)' }}
            >
              <Stack spacing={0.5}>
                <Typography fontWeight={600}>{methodName(row.payment_method_code)}</Typography>
                <SummaryRow label={t('cashRegister.close.expected')} value={formatMoney(row.system_calculated_amount)} />
                <SummaryRow label={t('cashRegister.summary.counted')} value={formatMoney(row.physical_reported_amount)} />
                <SummaryRow label={t('cashRegister.close.difference')} value={formatMoney(row.discrepancy)} highlight={row.discrepancy !== 0} />
                {row.adjustment_reason && (
                  <Typography variant="body2" sx={{ color: 'var(--color-secondary)' }}>
                    {t('cashRegister.summary.note')} {row.adjustment_reason}
                  </Typography>
                )}
              </Stack>
            </Paper>
          ))}

          <Button variant="contained" onClick={onDone} sx={{ ...brandFilledBtnSx, alignSelf: 'center', px: 4 }}>
            {t('cashRegister.summary.done')}
          </Button>
        </Stack>
      </Paper>
    </div>
  )
}
