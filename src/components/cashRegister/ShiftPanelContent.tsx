import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'react-toastify'
import { Box, Button, Chip, CircularProgress, Tooltip, Typography } from '@mui/material'
import type { Shift } from '../../models/shift'
import { useShiftStore } from '../../store/shift'
import { shiftService } from '../../services/shift.service'
import { useShiftExpenses, usePendingRefunds, type ShiftSaleHistory } from '../../hooks/useShiftData'
import { formatMoney } from '../../utils/money'
import { formatDateTime, formatTime } from '../../utils/date'
import {
  outlinedActionBtnSmSx,
  outlinedActionBtnSx,
  outlinedToneBtnSx,
  shiftInfoCardSx,
  shiftInfoLabelSx,
  shiftInfoValueSx,
} from '../../constants/styleComponents'
import { PaymentMethodIcon } from '../shared/PaymentMethodIcon'
import { usePaymentMethodName } from './usePaymentMethodName'
import { SaleHistoryPanel } from './SaleHistoryPanel'
import { CloseCashModal } from './CloseCashModal'
import { RegisterExpenseModal } from './RegisterExpenseModal'

const closeShiftButtonSx = outlinedToneBtnSx('error', outlinedActionBtnSmSx)
const registerExpenseButtonSx = outlinedToneBtnSx('brand', {
  ...outlinedActionBtnSx,
  borderRadius: '10px',
  fontSize: '0.78rem',
  minHeight: 30,
  py: '4px',
  px: '10px',
  alignSelf: 'flex-start',
})
const compactRegisterExpenseButtonSx = { ...registerExpenseButtonSx, px: '6px', fontSize: '0.72rem', alignSelf: 'stretch' }

interface ShiftPanelContentProps {
  shift: Shift
  history: ShiftSaleHistory
  /** Mobile panel: start time, user and status under the title. */
  showDetails?: boolean
  /** Phone width: equal cards and the initial balance as icons. */
  compact?: boolean
  statusFilter?: 'select' | 'buttons'
}

/** The shift side of the sale screen: header, info cards and the sales of the shift. */
export const ShiftPanelContent = ({ shift, history, showDetails = false, compact = false, statusFilter }: ShiftPanelContentProps) => {
  const { t } = useTranslation()
  const methodName = usePaymentMethodName()
  const setShift = useShiftStore((state) => state.setShift)
  const { expenses, total: expensesTotal, loading: loadingExpenses } = useShiftExpenses(shift.id)
  const pendingRefunds = usePendingRefunds()
  const [closing, setClosing] = useState<Shift | null>(null)
  const [loadingClose, setLoadingClose] = useState(false)
  const [expenseModal, setExpenseModal] = useState(false)

  /** The close modal works on fresh totals: the shift is read again before it opens. */
  const openCloseCash = async () => {
    setLoadingClose(true)
    try {
      const active = await shiftService.active()
      if (!active) {
        toast.error(t('cashRegister.close.stale'))
        setShift(null)
        return
      }
      setShift(active)
      setClosing(active)
    } catch {
      toast.error(t('cashRegister.close.error'))
    } finally {
      setLoadingClose(false)
    }
  }

  return (
    <>
      <Box className="flex shrink-0 flex-col gap-2">
        <Box className="flex flex-wrap items-center justify-between gap-2">
          <Typography component="h2" noWrap sx={{ fontWeight: 800, fontSize: { xs: '1.1rem', lg: '1.15rem', xl: '22px' }, minWidth: 0 }}>
            {t('cashRegister.shift.title')}
          </Typography>
          <Button variant="outlined" onClick={openCloseCash} disabled={loadingClose} sx={{ ...closeShiftButtonSx, ml: 'auto' }}>
            {loadingClose && <CircularProgress size={14} color="inherit" sx={{ mr: 1 }} />}
            {t('cashRegister.shift.close')}
          </Button>
        </Box>

        {showDetails && (
          <Box className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <Typography variant="body2" sx={{ color: 'var(--color-secondary)' }}>
              {t('cashRegister.shift.start')}{' '}
              <Box component="span" sx={{ fontWeight: 700, color: 'var(--color-default)' }}>
                {formatDateTime(shift.start_datetime)}
              </Box>
            </Typography>
            <Chip
              size="small"
              label={t('cashRegister.shift.open')}
              sx={{ height: 20, fontSize: 11, fontWeight: 700, color: 'var(--color-success-text)', backgroundColor: 'var(--color-success-bg)' }}
            />
          </Box>
        )}
      </Box>

      <Box className={`grid shrink-0 ${compact ? 'grid-cols-3 gap-[6px]' : 'grid-cols-[0.85fr_1.15fr_1.2fr] gap-[10px]'}`}>
        <Box sx={shiftInfoCardSx}>
          <Typography component="span" sx={shiftInfoLabelSx}>
            {t('cashRegister.shift.startDate')}
          </Typography>
          <Typography sx={shiftInfoValueSx}>{compact ? formatTime(shift.start_datetime) : formatDateTime(shift.start_datetime)}</Typography>
        </Box>

        <Box sx={shiftInfoCardSx}>
          <Typography component="span" sx={shiftInfoLabelSx}>
            {t('cashRegister.shift.initialBalance')}
          </Typography>
          {shift.initial_balance.map((item) =>
            compact ? (
              <Tooltip key={item.payment_method_code} title={`${methodName(item.payment_method_code)}: ${formatMoney(item.amount)}`}>
                <Box className="flex items-center justify-between gap-1" sx={{ color: 'var(--color-secondary)' }}>
                  <PaymentMethodIcon code={item.payment_method_code} sx={{ fontSize: 16 }} />
                  <Typography noWrap sx={{ ...shiftInfoValueSx, fontSize: '0.78rem' }}>
                    {formatMoney(item.amount)}
                  </Typography>
                </Box>
              </Tooltip>
            ) : (
              <Box key={item.payment_method_code} className="flex items-center justify-between gap-2">
                <Typography noWrap sx={{ color: 'var(--color-secondary)', fontSize: '0.8rem' }}>
                  {methodName(item.payment_method_code)}
                </Typography>
                <Typography noWrap sx={shiftInfoValueSx}>
                  {formatMoney(item.amount)}
                </Typography>
              </Box>
            )
          )}
        </Box>

        <Box sx={shiftInfoCardSx}>
          <Typography component="span" sx={shiftInfoLabelSx}>
            {t('cashRegister.shift.expenses')}
          </Typography>
          <Typography noWrap sx={shiftInfoValueSx}>
            {formatMoney(expensesTotal)}
          </Typography>
          <Button variant="outlined" onClick={() => setExpenseModal(true)} sx={compact ? compactRegisterExpenseButtonSx : registerExpenseButtonSx}>
            {t('cashRegister.shift.registerExpense')}
          </Button>
          {pendingRefunds.length > 0 && (
            <Typography variant="caption" sx={{ color: 'var(--color-warning-text)', fontWeight: 700 }}>
              {t('cashRegister.shift.pendingRefunds', { count: pendingRefunds.length })}
            </Typography>
          )}
        </Box>
      </Box>

      <Box className="flex min-h-0 flex-1 flex-col">
        <SaleHistoryPanel history={history} statusFilter={statusFilter} />
      </Box>

      {closing && <CloseCashModal shift={closing} onClose={() => setClosing(null)} />}
      {expenseModal && (
        <RegisterExpenseModal
          shiftId={shift.id}
          expenses={expenses}
          total={expensesTotal}
          loadingExpenses={loadingExpenses}
          pendingRefunds={pendingRefunds}
          initialRefundSale={null}
          onClose={() => setExpenseModal(false)}
        />
      )}
    </>
  )
}
