import { useTranslation } from 'react-i18next'
import { Box, Chip, Paper, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, Typography } from '@mui/material'
import type { Product } from '../../models/product'
import { formatMoney } from '../../utils/money'
import { EditActionIcon, RestoreActionIcon, VoidActionIcon } from '../shared/ActionIcon'
import { TruncatedText } from '../shared/TruncatedText'

interface ProductListProps {
  products: Product[]
  total: number
  loading: boolean
  page: number
  rowsPerPage: number
  onPageChange: (page: number) => void
  onRowsPerPageChange: (rows: number) => void
  onEdit: (product: Product) => void
  onToggleActive: (product: Product) => void
}

const COLUMNS = ['name', 'company', 'category', 'basePrice', 'price', 'stock', 'status', 'actions'] as const
const LEFT_COLUMNS: readonly string[] = ['name', 'company', 'category']
const RIGHT_COLUMNS: readonly string[] = ['basePrice', 'price', 'stock']

const money = (amount: number | null) => (amount === null ? '—' : formatMoney(amount))

const StatusChip = ({ product }: { product: Product }) => {
  const { t } = useTranslation()
  const active = !product.deleted_at
  const accent = active ? 'var(--color-success-text)' : 'var(--color-error-text)'
  return (
    <Chip
      size="small"
      label={t(active ? 'products.active' : 'products.inactive')}
      sx={{
        height: 22,
        fontSize: 11,
        fontWeight: 700,
        borderRadius: 999,
        color: accent,
        backgroundColor: `color-mix(in srgb, ${accent} 14%, transparent)`,
      }}
    />
  )
}

/** Red when it ran out (the sale screen cannot sell it), orange when it reached its minimum. */
const StockText = ({ product }: { product: Product }) => {
  const { stock, min_stock } = product
  const color = stock <= 0 ? 'var(--color-error-text)' : min_stock !== null && stock <= min_stock ? 'var(--color-warning-text)' : 'inherit'
  return (
    <Box component="span" sx={{ fontWeight: 600, color }}>
      {stock}
    </Box>
  )
}

const Actions = ({ product, onEdit, onToggleActive }: { product: Product; onEdit: () => void; onToggleActive: () => void }) => {
  const { t } = useTranslation()
  return (
    <Stack direction="row" spacing={1} justifyContent="center">
      {/* The backend refuses to edit an inactive product: it is reactivated first. */}
      <EditActionIcon
        onClick={onEdit}
        tooltip={product.deleted_at ? t('products.editInactive') : t('products.edit')}
        disabled={Boolean(product.deleted_at)}
      />
      {product.deleted_at ? (
        <RestoreActionIcon onClick={onToggleActive} tooltip={t('products.restore')} />
      ) : (
        <VoidActionIcon onClick={onToggleActive} tooltip={t('products.deactivate')} />
      )}
    </Stack>
  )
}

/** Products as a table from `md` up and as cards on phones, sharing pagination and actions. */
export const ProductList = ({
  products,
  total,
  loading,
  page,
  rowsPerPage,
  onPageChange,
  onRowsPerPageChange,
  onEdit,
  onToggleActive,
}: ProductListProps) => {
  const { t } = useTranslation()
  const categoryName = (product: Product) => product.category?.name ?? t('products.noCategory')
  const companyName = (product: Product) => product.company?.name ?? t('products.noCompany')

  const message = loading ? t('cashRegister.loading') : products.length === 0 ? t('products.empty') : null

  return (
    <Paper
      variant="outlined"
      sx={{
        borderRadius: 4,
        borderColor: 'var(--color-line)',
        overflow: 'hidden',
        background: 'var(--color-surface)',
        color: 'var(--color-default)',
      }}
    >
      {/* Desktop and tablet: table. */}
      <TableContainer sx={{ display: { xs: 'none', md: 'block' } }}>
        <Table size="medium" aria-label={t('products.title')}>
          <TableHead>
            <TableRow>
              {COLUMNS.map((column) => (
                <TableCell
                  key={column}
                  sx={{
                    fontWeight: 700,
                    color: 'var(--color-secondary)',
                    textAlign: LEFT_COLUMNS.includes(column) ? 'left' : RIGHT_COLUMNS.includes(column) ? 'right' : 'center',
                  }}
                >
                  {t(`products.columns.${column}`)}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {message ? (
              <TableRow>
                <TableCell colSpan={COLUMNS.length} align="center" sx={{ py: 6, color: 'var(--color-secondary)' }}>
                  {message}
                </TableCell>
              </TableRow>
            ) : (
              products.map((product) => (
                <TableRow key={product.id} hover sx={{ opacity: product.deleted_at ? 0.65 : 1 }}>
                  <TableCell sx={{ maxWidth: 280 }}>
                    <Typography component="div" fontWeight={600} sx={{ minWidth: 0, fontSize: '0.9rem' }}>
                      <TruncatedText text={product.name ?? ''} />
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ maxWidth: 180, color: 'var(--color-secondary)' }}>
                    <TruncatedText text={companyName(product)} />
                  </TableCell>
                  <TableCell sx={{ maxWidth: 180, color: 'var(--color-secondary)' }}>
                    <TruncatedText text={categoryName(product)} />
                  </TableCell>
                  <TableCell align="right" sx={{ color: 'var(--color-secondary)', whiteSpace: 'nowrap' }}>
                    {money(product.base_price)}
                  </TableCell>
                  <TableCell align="right" sx={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
                    {money(product.price)}
                  </TableCell>
                  <TableCell align="right">
                    <StockText product={product} />
                  </TableCell>
                  <TableCell align="center">
                    <StatusChip product={product} />
                  </TableCell>
                  <TableCell>
                    <Actions product={product} onEdit={() => onEdit(product)} onToggleActive={() => onToggleActive(product)} />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Phones: one card per product. */}
      <Stack spacing={1} sx={{ display: { xs: 'flex', md: 'none' }, p: 1.5 }}>
        {message ? (
          <Typography align="center" sx={{ py: 6, color: 'var(--color-secondary)' }}>
            {message}
          </Typography>
        ) : (
          products.map((product) => (
            <Box
              key={product.id}
              sx={{
                p: 1.5,
                borderRadius: 3,
                border: '1px solid var(--color-line)',
                backgroundColor: 'var(--color-overlay)',
                opacity: product.deleted_at ? 0.7 : 1,
              }}
            >
              <Stack direction="row" spacing={1.5} alignItems="flex-start" justifyContent="space-between" sx={{ minWidth: 0 }}>
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Typography component="div" fontWeight={700} sx={{ minWidth: 0, fontSize: '0.95rem' }}>
                    <TruncatedText text={product.name ?? ''} />
                  </Typography>
                  <Typography component="div" variant="body2" sx={{ color: 'var(--color-secondary)', minWidth: 0 }}>
                    <TruncatedText text={`${companyName(product)} · ${categoryName(product)}`} />
                  </Typography>
                </Box>
                <Typography fontWeight={700} sx={{ whiteSpace: 'nowrap' }}>
                  {money(product.price)}
                </Typography>
              </Stack>
              <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1} sx={{ mt: 1.5 }}>
                <Stack direction="row" spacing={1} alignItems="center">
                  <Typography variant="body2">
                    {t('products.columns.stock')}: <StockText product={product} />
                  </Typography>
                  <StatusChip product={product} />
                </Stack>
                <Actions product={product} onEdit={() => onEdit(product)} onToggleActive={() => onToggleActive(product)} />
              </Stack>
            </Box>
          ))
        )}
      </Stack>

      <Box sx={{ borderTop: '1px solid var(--color-line)' }}>
        <TablePagination
          component="div"
          count={total}
          page={page}
          rowsPerPage={rowsPerPage}
          onPageChange={(_, next) => onPageChange(next)}
          onRowsPerPageChange={(event) => onRowsPerPageChange(parseInt(event.target.value, 10))}
          rowsPerPageOptions={[10, 25, 50]}
          labelRowsPerPage={t('cashRegister.history.rows')}
          labelDisplayedRows={({ from, to, count }) => `${from}–${to} ${t('cashRegister.history.of')} ${count}`}
          sx={{ '& .MuiToolbar-root': { px: 2, flexWrap: 'wrap' } }}
        />
      </Box>
    </Paper>
  )
}
