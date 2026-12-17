import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Alert, Box, ButtonBase, CircularProgress, Collapse, Stack, TextField, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import type { DailyProfit } from '../models/report'
import { MAX_REPORT_DAYS, useDailyReport } from '../hooks/useDailyReport'
import { formatMoney } from '../utils/money'
import { todayDay } from '../utils/date'
import { infoToggleSelectedSx } from '../constants/styleComponents'
import { SummaryLine, WithoutCostNotice } from '../components/cashRegister/ProfitLines'

type Preset = 'today' | 'week' | 'month' | ''

/** YYYY-MM-DD plus `days`, counted on the calendar (no time zone involved). */
const addDays = (day: string, days: number) => {
  const date = new Date(`${day}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

const presetRange = (preset: Exclude<Preset, ''>) => {
  const today = todayDay()
  if (preset === 'today') return { from: today, to: today }
  if (preset === 'week') return { from: addDays(today, -6), to: today }
  return { from: `${today.slice(0, 8)}01`, to: today }
}

const dayLabel = new Intl.DateTimeFormat('es-BO', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' })
const formatDayLabel = (day: string) => {
  const label = dayLabel.format(new Date(`${day}T00:00:00Z`))
  return label.charAt(0).toUpperCase() + label.slice(1)
}

const presetButtonsSx = {
  '& .MuiToggleButton-root': {
    borderRadius: 999,
    px: 1.5,
    py: 0.25,
    textTransform: 'none',
    fontWeight: 700,
    fontSize: '0.8rem',
    borderColor: 'var(--color-line-strong)',
    color: 'var(--color-secondary)',
    whiteSpace: 'nowrap',
  },
  '& .Mui-selected': infoToggleSelectedSx,
}

const Figure = ({ label, value, color }: { label: string; value: string; color?: string }) => (
  <Box className="min-w-0 px-3 py-2">
    <Typography noWrap sx={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-secondary)' }}>
      {label}
    </Typography>
    <Typography noWrap sx={{ fontSize: { xs: '1.25rem', sm: '1.35rem' }, fontWeight: 800, color: color ?? 'var(--color-default)' }}>
      {value}
    </Typography>
  </Box>
)

const profitColor = (amount: number) => (amount < 0 ? 'var(--color-error-text)' : 'var(--color-success-text)')

/** One day: sales and profit at a glance; tapping it shows the detail and each seller. */
const DayRow = ({ day }: { day: DailyProfit }) => {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)

  return (
    <Box className="border-b border-line last:border-b-0">
      <ButtonBase
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="grid w-full items-center gap-x-3 px-3 py-2 text-left"
        sx={{
          gridTemplateColumns: { xs: 'minmax(0,1fr) auto auto', sm: 'minmax(0,1fr) 120px 120px 120px auto' },
          '&:hover': { backgroundColor: 'var(--color-raised)' },
        }}
      >
        <Box className="min-w-0">
          <Typography fontWeight={700} noWrap sx={{ fontSize: '0.9rem' }}>
            {formatDayLabel(day.date)}
          </Typography>
          <Typography variant="caption" sx={{ color: 'var(--color-secondary)' }}>
            {t('reports.salesCount', { count: day.sales_count })}
          </Typography>
        </Box>
        <Typography noWrap sx={{ textAlign: 'right', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
          {formatMoney(day.sales)}
        </Typography>
        <Typography
          noWrap
          sx={{
            display: { xs: 'none', sm: 'block' },
            textAlign: 'right',
            fontWeight: 700,
            color: profitColor(day.profit),
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {formatMoney(day.profit)}
        </Typography>
        <Typography noWrap sx={{ textAlign: 'right', fontWeight: 800, color: profitColor(day.net_profit), fontVariantNumeric: 'tabular-nums' }}>
          {formatMoney(day.net_profit)}
        </Typography>
        <ExpandMoreIcon
          fontSize="small"
          sx={{ color: 'var(--color-secondary)', transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 150ms' }}
        />
      </ButtonBase>
      <Collapse in={open} unmountOnExit>
        <Box sx={{ px: 3, pb: 1.5 }}>
          <SummaryLine label={t('cashRegister.profit.cost')} value={`−${formatMoney(day.cost)}`} />
          <SummaryLine label={t('cashRegister.profit.profit')} value={formatMoney(day.profit)} />
          <SummaryLine label={t('cashRegister.profit.expenses')} value={`−${formatMoney(day.expenses)}`} />
          <WithoutCostNotice items={day.without_cost.items} />
          {day.by_seller.length > 0 && (
            <Box sx={{ mt: 1, pt: 1, borderTop: '1px solid var(--color-line)' }}>
              {day.by_seller.map((seller) => (
                <SummaryLine
                  key={seller.user.id}
                  label={t('cashRegister.profit.seller', { name: seller.user.name, count: seller.sales_count })}
                  value={`${formatMoney(seller.sales)} (+${formatMoney(seller.profit)})`}
                />
              ))}
            </Box>
          )}
        </Box>
      </Collapse>
    </Box>
  )
}

/** "Resumen por día" (ADMIN): sales and profit of each day in a range, with each seller. */
export const ReportsPage = () => {
  const { t } = useTranslation()
  const [preset, setPreset] = useState<Preset>('week')
  const [range, setRange] = useState(presetRange('week'))
  const { report, valid, failed, loading } = useDailyReport(range.from, range.to)

  const changeDate = (key: 'from' | 'to', value: string) => {
    setPreset('')
    setRange((prev) => ({ ...prev, [key]: value }))
  }

  // Newest first, and only days with movement: a week of zeros says nothing.
  const days = (report?.days ?? []).filter((day) => day.sales_count > 0 || day.expenses > 0).reverse()
  const total = report?.total

  return (
    <div className="p-3 sm:p-5 lg:p-8 flex flex-col gap-3 sm:gap-4">
      <Typography component="h1" variant="h5" fontWeight={800}>
        {t('reports.title')}
      </Typography>

      <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} alignItems={{ md: 'center' }}>
        <ToggleButtonGroup
          exclusive
          size="small"
          value={preset}
          onChange={(_, value: Preset | null) => {
            if (!value) return
            setPreset(value)
            setRange(presetRange(value as Exclude<Preset, ''>))
          }}
          sx={presetButtonsSx}
          aria-label={t('reports.range')}
        >
          <ToggleButton value="today">{t('reports.today')}</ToggleButton>
          <ToggleButton value="week">{t('reports.week')}</ToggleButton>
          <ToggleButton value="month">{t('reports.month')}</ToggleButton>
        </ToggleButtonGroup>
        <Stack direction="row" spacing={1.5}>
          <TextField
            type="date"
            label={t('reports.from')}
            value={range.from}
            onChange={(event) => changeDate('from', event.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
            sx={{ flex: { xs: 1, sm: 'none' }, width: { sm: 170 } }}
          />
          <TextField
            type="date"
            label={t('reports.to')}
            value={range.to}
            onChange={(event) => changeDate('to', event.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
            sx={{ flex: { xs: 1, sm: 'none' }, width: { sm: 170 } }}
          />
        </Stack>
      </Stack>

      {!valid && range.from && range.to && <Alert severity="warning">{t('reports.invalidRange', { max: MAX_REPORT_DAYS })}</Alert>}
      {failed && <Alert severity="error">{t('reports.loadError')}</Alert>}

      {total && (
        <Box className="overflow-hidden rounded-2xl border border-line bg-surface">
          <Box className="grid grid-cols-3" sx={{ '& > * + *': { borderLeft: '1px solid var(--color-line)' } }}>
            <Figure label={t('reports.sales')} value={formatMoney(total.sales)} />
            <Figure label={t('cashRegister.profit.profit')} value={formatMoney(total.profit)} color={profitColor(total.profit)} />
            <Figure label={t('cashRegister.profit.netProfit')} value={formatMoney(total.net_profit)} color={profitColor(total.net_profit)} />
          </Box>
          {total.without_cost.items > 0 && (
            <Box sx={{ px: 1.5, pb: 1 }}>
              <WithoutCostNotice items={total.without_cost.items} />
            </Box>
          )}
        </Box>
      )}

      <Box className="overflow-hidden rounded-2xl border border-line bg-surface">
        <Box
          className="grid gap-x-3 border-b border-line px-3 py-2"
          sx={{
            gridTemplateColumns: { xs: 'minmax(0,1fr) auto auto', sm: 'minmax(0,1fr) 120px 120px 120px auto' },
            '& > *': { fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-secondary)', textAlign: 'right' },
            '& > :first-of-type': { textAlign: 'left' },
          }}
        >
          <span>{t('reports.day')}</span>
          <span>{t('reports.sales')}</span>
          <Box component="span" sx={{ display: { xs: 'none', sm: 'block' } }}>
            {t('cashRegister.profit.profit')}
          </Box>
          <span>{t('cashRegister.profit.netProfit')}</span>
          <Box component="span" sx={{ width: 20 }} />
        </Box>

        {loading ? (
          <Box className="flex justify-center p-6">
            <CircularProgress size={28} />
          </Box>
        ) : days.length === 0 ? (
          <Typography align="center" sx={{ p: 4, color: 'var(--color-secondary)' }}>
            {t('reports.empty')}
          </Typography>
        ) : (
          days.map((day) => <DayRow key={day.date} day={day} />)
        )}
      </Box>
    </div>
  )
}
