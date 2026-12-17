import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Box, Typography } from '@mui/material'
import type { ProfitWithSellers } from '../../models/shift'
import { formatMoney } from '../../utils/money'

export const SummaryLine = ({ label, value, strong = false, color }: { label: ReactNode; value: string; strong?: boolean; color?: string }) => (
  <Box className="flex items-baseline justify-between gap-3" sx={{ py: 0.25 }}>
    <Typography variant="body2" sx={{ color: strong ? 'var(--color-default)' : 'var(--color-secondary)', fontWeight: strong ? 800 : 400 }}>
      {label}
    </Typography>
    <Typography
      variant="body2"
      noWrap
      sx={{ fontWeight: strong ? 800 : 600, color: color ?? 'var(--color-default)', fontVariantNumeric: 'tabular-nums' }}
    >
      {value}
    </Typography>
  </Box>
)

/** Products sold without a purchase price: their profit is not counted, so it may be higher. */
export const WithoutCostNotice = ({ items }: { items: number }) => {
  const { t } = useTranslation()
  if (items === 0) return null
  return (
    <Typography variant="caption" component="p" sx={{ color: 'var(--color-warning-text)', fontWeight: 600, mt: 0.5 }}>
      {t('cashRegister.profit.withoutCost', { count: items })}
    </Typography>
  )
}

/** Sales, purchase price, profit, expenses and net profit, then what each seller sold and earned. */
export const ProfitLines = ({ profit, showSellers = true }: { profit: ProfitWithSellers; showSellers?: boolean }) => {
  const { t } = useTranslation()
  return (
    <>
      <SummaryLine label={t('cashRegister.profit.sales', { count: profit.sales_count })} value={formatMoney(profit.sales)} />
      <SummaryLine label={t('cashRegister.profit.cost')} value={`−${formatMoney(profit.cost)}`} />
      <SummaryLine label={t('cashRegister.profit.profit')} value={formatMoney(profit.profit)} strong />
      <SummaryLine label={t('cashRegister.profit.expenses')} value={`−${formatMoney(profit.expenses)}`} />
      <SummaryLine
        label={t('cashRegister.profit.netProfit')}
        value={formatMoney(profit.net_profit)}
        strong
        color={profit.net_profit < 0 ? 'var(--color-error-text)' : 'var(--color-success-text)'}
      />
      <WithoutCostNotice items={profit.without_cost.items} />

      {showSellers && profit.by_seller.length > 0 && (
        <Box sx={{ mt: 1, pt: 1, borderTop: '1px solid var(--color-line)' }}>
          {profit.by_seller.map((seller) => (
            <SummaryLine
              key={seller.user.id}
              label={t('cashRegister.profit.seller', { name: seller.user.name, count: seller.sales_count })}
              value={`${formatMoney(seller.sales)} (+${formatMoney(seller.profit)})`}
            />
          ))}
        </Box>
      )}
    </>
  )
}
