import { useTranslation } from 'react-i18next'
import { Box, Chip, Divider, Stack, Typography } from '@mui/material'
import type { Sale } from '../../models/sale'
import { formatMoney } from '../../utils/money'
import { formatDateTime } from '../../utils/date'
import { ModalStandard } from '../shared/ModalStandard'

const Detail = ({ label, value }: { label: string; value: string }) => (
  <Box sx={{ minWidth: 0 }}>
    <Typography variant="caption" sx={{ color: 'var(--color-secondary)' }}>
      {label}
    </Typography>
    <Typography fontWeight={700} sx={{ color: 'var(--color-default)', wordBreak: 'break-word' }}>
      {value}
    </Typography>
  </Box>
)

/** Detail of a sale: payment, products and, when voided, who voided it and why. */
export const SaleViewModal = ({ sale, onClose }: { sale: Sale; onClose: () => void }) => {
  const { t } = useTranslation()
  const voided = sale.status === 'VOIDED'

  return (
    <ModalStandard isOpen onClose={onClose} title={t('cashRegister.view.title', { id: sale.id })}>
      <Stack spacing={2}>
        <Box className="flex justify-center">
          <Chip
            label={voided ? t('cashRegister.status.VOIDED') : t('cashRegister.status.VALID')}
            sx={{
              fontWeight: 700,
              color: voided ? 'var(--color-error-text)' : 'var(--color-success-text)',
              backgroundColor: voided ? 'var(--color-error-bg)' : 'var(--color-success-bg)',
            }}
          />
        </Box>
        <Box className="grid grid-cols-2 gap-3 rounded-3xl border border-line bg-raised p-4">
          <Detail label={t('cashRegister.view.date')} value={formatDateTime(sale.created_at)} />
          <Detail label={t('cashRegister.view.seller')} value={sale.user?.name ?? '—'} />
          <Detail label={t('cashRegister.view.method')} value={sale.payment_method_name} />
          <Detail label={t('cashRegister.view.reference')} value={sale.payment_reference || '—'} />
        </Box>

        <Box className="overflow-hidden rounded-2xl border border-line">
          {sale.items.map((item) => (
            <Box key={item.id} className="flex items-center justify-between gap-3 border-b border-line px-3 py-2 last:border-b-0">
              <Box sx={{ minWidth: 0 }}>
                <Typography fontWeight={600} noWrap>
                  {item.product_name ?? `#${item.product_id}`}
                </Typography>
                <Typography variant="caption" sx={{ color: 'var(--color-secondary)' }}>
                  {item.quantity} × {formatMoney(item.unit_price)}
                </Typography>
              </Box>
              <Typography fontWeight={700}>{formatMoney(item.subtotal)}</Typography>
            </Box>
          ))}
          <Box className="flex items-center justify-between px-3 py-2" sx={{ backgroundColor: 'var(--color-raised)' }}>
            <Typography fontWeight={700}>{t('cashRegister.view.total')}</Typography>
            <Typography fontWeight={800}>{formatMoney(sale.total_amount)}</Typography>
          </Box>
        </Box>

        {voided && sale.void && (
          <>
            <Divider sx={{ borderColor: 'var(--color-line)' }} />
            <Box className="rounded-2xl p-3" sx={{ backgroundColor: 'var(--color-error-bg)', border: '1px solid var(--color-error-border)' }}>
              <Typography fontWeight={700} sx={{ color: 'var(--color-error-text)', fontSize: 13 }}>
                {t('cashRegister.view.voidedBy', { name: sale.void.voided_by?.name ?? '—', date: formatDateTime(sale.void.voided_at) })}
              </Typography>
              {sale.void.reason && <Typography sx={{ color: 'var(--color-error-text)', fontSize: 13 }}>{sale.void.reason}</Typography>}
            </Box>
          </>
        )}
      </Stack>
    </ModalStandard>
  )
}
