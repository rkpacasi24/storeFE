import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'react-toastify'
import { useShallow } from 'zustand/shallow'
import { Box, Button, IconButton, Typography } from '@mui/material'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline'
import type { useCart } from '../../hooks/useCart'
import { useElementWidth } from '../../hooks/useElementWidth'
import { useShiftStore } from '../../store/shift'
import { saleService } from '../../services/sale.service'
import { formatMoney, fromCents, toCents } from '../../utils/money'
import { errorCode, errorStatus } from '../../utils/apiError'
import { cartFooterBtnSx, outlinedToneBtnSx, type OutlinedTone } from '../../constants/styleComponents'
import { TruncatedText } from '../shared/TruncatedText'
import { PaymentMethodIcon } from '../shared/PaymentMethodIcon'
import { QuantityStepper } from './QuantityStepper'
import { ModalCashPayment, ModalNonCashPayment } from './PaymentModals'

/** Fixed columns of the rows; the product name takes the rest. Keep in sync with `layoutForWidth`. */
const COLUMNS_GRID = {
  compact: 'grid items-center grid-cols-[minmax(0,1fr)_92px_88px_92px_30px] gap-[10px]',
  wide: 'grid items-center grid-cols-[minmax(0,1fr)_112px_110px_116px_34px] gap-[14px]',
}
const STACKED_GRID = 'grid items-center grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)_26px] gap-2'

/** Narrowest the product name may get before a row moves to two lines. */
const NAME_MIN_WIDTH = 140
const ROW_PADDING = 24
const COMPACT_FIXED = 92 + 88 + 92 + 30 + 4 * 10
const WIDE_FIXED = 112 + 110 + 116 + 34 + 4 * 14

/** Decided from the cart's own width, not the viewport: the cart can be narrow on any screen. */
const layoutForWidth = (bodyWidth: number) => {
  const available = bodyWidth - ROW_PADDING
  if (available >= WIDE_FIXED + NAME_MIN_WIDTH) return 'wide'
  if (available >= COMPACT_FIXED + NAME_MIN_WIDTH) return 'compact'
  return 'stacked'
}

const headerCellSx = {
  fontSize: 12,
  fontWeight: 700,
  textTransform: 'uppercase' as const,
  letterSpacing: '0.04em',
  color: 'var(--color-secondary)',
  whiteSpace: 'nowrap' as const,
}

const cancelBtnSx = outlinedToneBtnSx('error', cartFooterBtnSx)
const METHOD_TONES: Record<string, OutlinedTone> = { CASH: 'brand' }

interface SaleCartTableProps {
  cart: ReturnType<typeof useCart>
}

/**
 * The cart: quantity, price and subtotal per product, and the total with the payment
 * buttons fixed underneath. Only the body scrolls.
 */
export const SaleCartTable = ({ cart }: SaleCartTableProps) => {
  const { t } = useTranslation()
  const [paymentMethods, refresh] = useShiftStore(useShallow((state) => [state.paymentMethods, state.refresh]))
  const [paying, setPaying] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const [bodyRef, bodyWidth] = useElementWidth<HTMLDivElement>('client')
  const rowLayout = layoutForWidth(bodyWidth)
  const isStacked = rowLayout === 'stacked'
  const columnsGrid = rowLayout === 'wide' ? COLUMNS_GRID.wide : COLUMNS_GRID.compact
  const isReadyToPay = cart.lines.length > 0

  const charge = async (methodCode: string, reference?: string) => {
    if (loading) return
    setLoading(true)
    try {
      const sale = await saleService.store({
        payment_method_code: methodCode,
        payment_reference: reference,
        items: cart.lines.map((line) => ({ product_id: line.product.id, quantity: line.quantity })),
      })
      toast.success(t('cashRegister.cart.success', { id: sale.id, total: formatMoney(sale.total_amount) }))
      cart.clear()
      setPaying(null)
    } catch (error) {
      if (errorCode(error) === 'SHIFT_REQUIRED') toast.error(t('cashRegister.cart.noShift'))
      else if (errorStatus(error) === 422) toast.error(t('cashRegister.cart.invalidItems'))
      else toast.error(t('cashRegister.cart.error'))
      setPaying(null)
    } finally {
      setLoading(false)
      void refresh()
    }
  }

  const payingMethod = paymentMethods.find((method) => method.code === paying)

  return (
    <Box className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-line bg-surface">
      {!isStacked && (
        // Same scrollbar gutter as the body, so the headers stay over their columns.
        <Box className={`${columnsGrid} shrink-0 overflow-y-hidden border-b border-line px-3 py-2 [scrollbar-gutter:stable]`}>
          <Typography sx={headerCellSx}>{t('cashRegister.cart.product')}</Typography>
          <Typography sx={{ ...headerCellSx, textAlign: 'center' }}>{t('cashRegister.cart.quantity')}</Typography>
          <Typography sx={{ ...headerCellSx, textAlign: 'right' }}>{t('cashRegister.cart.price')}</Typography>
          <Typography sx={{ ...headerCellSx, textAlign: 'right' }}>{t('cashRegister.cart.subtotal')}</Typography>
          <span />
        </Box>
      )}

      <Box ref={bodyRef} className="min-h-0 flex-1 overflow-y-auto [scrollbar-gutter:stable]">
        {cart.lines.length === 0 ? (
          <Typography variant="body2" align="center" sx={{ color: 'var(--color-secondary)', py: 4, px: 2 }}>
            {t('cashRegister.cart.empty')}
          </Typography>
        ) : (
          cart.lines.map(({ product, quantity }) => {
            const price = product.price ?? 0
            const name = (
              <Box sx={{ minWidth: 0 }}>
                <TruncatedText text={product.name} className="font-semibold" />
                <Typography variant="caption" noWrap component="p" sx={{ color: 'var(--color-secondary)' }}>
                  {t('cashRegister.products.stock', { count: product.stock })}
                </Typography>
              </Box>
            )
            const stepper = <QuantityStepper quantity={quantity} max={product.stock} onChange={(next) => cart.setQuantity(product.id, next)} />
            const unitPrice = (
              <Typography noWrap sx={{ textAlign: isStacked ? 'left' : 'right', fontSize: '0.85rem', color: 'var(--color-secondary)' }}>
                {formatMoney(price)}
              </Typography>
            )
            const subtotal = (
              <Typography fontWeight={700} noWrap sx={{ textAlign: 'right', fontSize: '0.875rem' }}>
                {formatMoney(fromCents(toCents(price) * quantity))}
              </Typography>
            )
            const remove = (
              <IconButton
                size="small"
                aria-label={t('cashRegister.cart.removeProduct', { product: product.name })}
                onClick={() => cart.remove(product.id)}
                sx={{ color: 'var(--color-error-text)', border: '1px solid var(--color-error-border)', p: '3px' }}
              >
                <DeleteOutlineIcon sx={{ fontSize: 18 }} />
              </IconButton>
            )

            return (
              <Box key={product.id} className={`border-b border-line last:border-b-0 ${isStacked ? 'px-2 py-1.5' : 'px-3 py-2'}`}>
                {isStacked ? (
                  <>
                    {name}
                    <Box className={`${STACKED_GRID} mt-1`}>
                      {stepper}
                      {unitPrice}
                      {subtotal}
                      {remove}
                    </Box>
                  </>
                ) : (
                  <Box className={columnsGrid}>
                    {name}
                    {stepper}
                    {unitPrice}
                    {subtotal}
                    {remove}
                  </Box>
                )}
              </Box>
            )
          })
        )}
      </Box>

      <Box className="@container shrink-0 space-y-2 border-t border-line p-3" sx={{ backgroundColor: 'var(--color-raised)' }}>
        <Box className="flex items-baseline justify-between">
          <Typography fontWeight={700}>{t('cashRegister.cart.total', { count: cart.units })}</Typography>
          <Typography fontWeight={800} sx={{ fontSize: '1.15rem' }}>
            {formatMoney(cart.total)}
          </Typography>
        </Box>

        {/* By the cart's own width: in the half-screen column four buttons do not fit in one row. */}
        <Box className={`grid gap-2 ${paymentMethods.length + 1 > 3 ? 'grid-cols-2 @lg:grid-cols-4' : 'grid-cols-3'}`}>
          <Button variant="outlined" onClick={cart.clear} disabled={!isReadyToPay || loading} sx={cancelBtnSx}>
            {t('cashRegister.cart.cancelSale')}
          </Button>
          {paymentMethods.map((method) => (
            <Button
              key={method.code}
              variant="outlined"
              disabled={!isReadyToPay || loading}
              onClick={() => setPaying(method.code)}
              startIcon={<PaymentMethodIcon code={method.code} fontSize="small" />}
              sx={outlinedToneBtnSx(METHOD_TONES[method.code] ?? 'info', cartFooterBtnSx)}
            >
              {method.name}
            </Button>
          ))}
        </Box>
      </Box>

      {paying === 'CASH' && (
        <ModalCashPayment total={cart.total} loading={loading} onClose={() => setPaying(null)} onConfirm={() => void charge('CASH')} />
      )}
      {paying && paying !== 'CASH' && (
        <ModalNonCashPayment
          methodName={payingMethod?.name ?? paying}
          total={cart.total}
          loading={loading}
          onClose={() => setPaying(null)}
          onConfirm={(reference) => void charge(paying, reference)}
        />
      )}
    </Box>
  )
}
