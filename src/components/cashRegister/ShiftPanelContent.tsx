import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'react-toastify'
import { Box, Button, Chip, CircularProgress, Typography } from '@mui/material'
import type { Shift } from '../../models/shift'
import { useShiftStore } from '../../store/shift'
import { shiftService } from '../../services/shift.service'
import { useShiftExpenses, usePendingRefunds, type ShiftSaleHistory } from '../../hooks/useShiftData'
import { useSessionUser } from '../../hooks/useSessionUser'
import { formatMoney, fromCents, toCents } from '../../utils/money'
import { formatTime, todayDay } from '../../utils/date'
import { outlinedActionBtnSmSx, outlinedToneBtnSx } from '../../constants/styleComponents'
import { usePaymentMethodName } from './usePaymentMethodName'
import { SaleHistoryPanel } from './SaleHistoryPanel'
import { CloseCashModal } from './CloseCashModal'
import { RegisterExpenseModal } from './RegisterExpenseModal'

const closeShiftButtonSx = outlinedToneBtnSx('error', outlinedActionBtnSmSx)

interface StatProps {
  label: string
  value: string
  detail: ReactNode
  valueColor?: string
  className?: string
}

const Stat = ({ label, value, detail, valueColor = 'var(--color-default)', className = '' }: StatProps) => (
  <Box className={`min-w-0 px-3 py-2 ${className}`}>
    <Typography
      component="span"
      noWrap
      sx={{ display: 'block', fontSize: { xs: '0.85rem', sm: '0.75rem' }, fontWeight: 700, color: 'var(--color-secondary)' }}
    >
      {label}
    </Typography>
    <Typography noWrap sx={{ fontSize: { xs: '1.5rem', sm: '1.3rem' }, fontWeight: 800, color: valueColor, fontVariantNumeric: 'tabular-nums' }}>
      {value}
    </Typography>
    <Typography component="div" sx={{ fontSize: { xs: '0.85rem', sm: '0.75rem' }, color: 'var(--color-secondary)', lineHeight: 1.3 }}>
      {detail}
    </Typography>
  </Box>
)

interface ShiftPanelContentProps {
  shift: Shift
  history: ShiftSaleHistory
  /** Phone width: "Dinero en caja" takes a whole row and "Cerrar caja" goes to the bottom. */
  compact?: boolean
}

/** The store's shift: who opened it and when, money and today's sales, expenses and the sales list. */
export const ShiftPanelContent = ({ shift, history, compact = false }: ShiftPanelContentProps) => {
  const { t } = useTranslation()
  const methodName = usePaymentMethodName()
  const session = useSessionUser()
  const setShift = useShiftStore((state) => state.setShift)
  const { expenses, total: expensesTotal, loading: loadingExpenses } = useShiftExpenses(shift.id)
  const pendingRefunds = usePendingRefunds()
  const [closing, setClosing] = useState<Shift | null>(null)
  const [loadingClose, setLoadingClose] = useState(false)
  const [expenseModal, setExpenseModal] = useState(false)

  const today = todayDay()
  const todaysExpenses = expenses.filter((expense) => new Date(expense.created_at).toLocaleDateString('en-CA') === today)
  const sumOf = (list: typeof expenses) => fromCents(list.reduce((acc, expense) => acc + toCents(expense.amount), 0))
  // Purchases paid from the register are not "gastos": they are shown on their own.
  const todayExpenses = sumOf(todaysExpenses.filter((expense) => expense.purchase_id === null))
  const todayPurchases = sumOf(todaysExpenses.filter((expense) => expense.purchase_id !== null))
  const sales = shift.today?.sales ?? { count: 0, total: 0 }
  const mySales = shift.today?.my_sales ?? { count: 0, total: 0 }
  const profit = shift.today?.profit

  /** The close modal works on fresh totals and the shift's profit: the shift is read again before it opens. */
  const openCloseCash = async () => {
    setLoadingClose(true)
    try {
      const fresh = await shiftService.show(shift.id)
      if (fresh.status !== 'OPEN') {
        toast.error(t('cashRegister.close.stale'))
        setShift(null)
        return
      }
      setClosing(fresh)
    } catch {
      toast.error(t('cashRegister.close.error'))
    } finally {
      setLoadingClose(false)
    }
  }

  const closeButton = session.isAdmin && (
    <Button
      variant="outlined"
      onClick={openCloseCash}
      disabled={loadingClose}
      sx={{ ...closeShiftButtonSx, ...(compact ? { width: '100%', minHeight: 44 } : { ml: 'auto' }) }}
    >
      {loadingClose && <CircularProgress size={14} color="inherit" sx={{ mr: 1 }} />}
      {t('cashRegister.shift.close')}
    </Button>
  )

  return (
    <>
      <Box className="flex shrink-0 flex-wrap items-center gap-x-2 gap-y-1">
        <Typography component="h2" sx={{ fontWeight: 800, fontSize: '1.15rem' }}>
          {t('cashRegister.shift.title')}
        </Typography>
        <Chip
          size="small"
          label={t('cashRegister.shift.open')}
          sx={{ height: 20, fontSize: 11, fontWeight: 700, color: 'var(--color-success-text)', backgroundColor: 'var(--color-success-bg)' }}
        />
        <Typography variant="body2" noWrap sx={{ color: 'var(--color-secondary)', minWidth: 0 }}>
          {t('cashRegister.shift.since', { time: formatTime(shift.start_datetime), name: shift.user?.name ?? '—' })}
        </Typography>
        {!compact && closeButton}
      </Box>

      <Box
        className={`grid shrink-0 overflow-hidden rounded-2xl border border-line ${compact ? 'grid-cols-2' : 'grid-cols-3'}`}
        sx={{ '& > * + *': { borderLeft: '1px solid var(--color-line)' } }}
      >
        <Stat
          className={compact ? 'col-span-2 !border-l-0' : ''}
          label={t('cashRegister.shift.money')}
          value={formatMoney(shift.totals?.expected ?? 0)}
          detail={(shift.totals?.by_method ?? [])
            .map((method) => `${methodName(method.payment_method_code)} ${formatMoney(method.expected)}`)
            .join(' · ')}
        />
        <Stat
          className={compact ? '!border-l-0 border-t border-line' : ''}
          label={t('cashRegister.shift.todaySales')}
          value={formatMoney(sales.total)}
          detail={t('cashRegister.shift.salesCount', { count: sales.count })}
        />
        {session.isAdmin && profit ? (
          <Stat
            className={compact ? 'border-t border-line' : ''}
            label={t('cashRegister.shift.todayProfit')}
            value={formatMoney(profit.profit)}
            valueColor="var(--color-success-text)"
            detail={t('cashRegister.shift.afterExpenses', { amount: formatMoney(profit.net_profit) })}
          />
        ) : (
          <Stat
            className={compact ? 'border-t border-line' : ''}
            label={t('cashRegister.shift.mySales')}
            value={formatMoney(mySales.total)}
            detail={t('cashRegister.shift.salesCount', { count: mySales.count })}
          />
        )}
      </Box>

      <Box className="flex shrink-0 flex-wrap items-center gap-x-2 gap-y-1">
        <Typography variant="body2" sx={{ color: 'var(--color-secondary)' }}>
          {t('cashRegister.shift.todayExpenses')}{' '}
          <Box component="span" sx={{ fontWeight: 700, color: 'var(--color-default)' }}>
            {formatMoney(todayExpenses)}
          </Box>
        </Typography>
        {todayPurchases > 0 && (
          <Typography variant="body2" sx={{ color: 'var(--color-secondary)' }}>
            · {t('cashRegister.shift.todayPurchases')}{' '}
            <Box component="span" sx={{ fontWeight: 700, color: 'var(--color-default)' }}>
              {formatMoney(todayPurchases)}
            </Box>
          </Typography>
        )}
        <Button
          size="small"
          onClick={() => setExpenseModal(true)}
          sx={{ textTransform: 'none', fontWeight: 700, color: 'var(--color-brand)', minWidth: 0, px: 1 }}
        >
          {t('cashRegister.shift.registerExpense')}
        </Button>
        {pendingRefunds.length > 0 && (
          <Typography variant="caption" sx={{ color: 'var(--color-warning-text)', fontWeight: 700 }}>
            {t('cashRegister.shift.pendingRefunds', { count: pendingRefunds.length })}
          </Typography>
        )}
      </Box>

      <SaleHistoryPanel history={history} />

      {compact && closeButton && <Box className="shrink-0 border-t border-line pt-3">{closeButton}</Box>}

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
