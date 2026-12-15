import { useTranslation } from 'react-i18next'
import { Box, Paper, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, Typography } from '@mui/material'
import type { Purchase } from '../../models/purchase'
import { formatMoney } from '../../utils/money'
import { formatDay } from '../../utils/date'
import { TruncatedText } from '../shared/TruncatedText'
import { PurchaseStatusChip } from './PurchaseStatusChip'

interface PurchaseListProps {
  purchases: Purchase[]
  total: number
  loading: boolean
  /** Shown instead of the rows, e.g. when the date range is reversed. */
  notice?: string | null
  page: number
  rowsPerPage: number
  onPageChange: (page: number) => void
  onRowsPerPageChange: (rows: number) => void
  onOpen: (purchase: Purchase) => void
}

const COLUMNS = ['date', 'supplier', 'products', 'total', 'status'] as const

export const PurchaseList = ({
  purchases,
  total,
  loading,
  notice,
  page,
  rowsPerPage,
  onPageChange,
  onRowsPerPageChange,
  onOpen,
}: PurchaseListProps) => {
  const { t } = useTranslation()

  const message = notice ?? (loading ? t('cashRegister.loading') : purchases.length === 0 ? t('purchases.empty') : null)
  const productsLabel = (purchase: Purchase) => t('purchases.productsCount', { count: purchase.items_count })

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
      <TableContainer sx={{ display: { xs: 'none', md: 'block' } }}>
        <Table size="medium" aria-label={t('purchases.title')}>
          <TableHead>
            <TableRow>
              {COLUMNS.map((column) => (
                <TableCell
                  key={column}
                  sx={{
                    fontWeight: 700,
                    color: 'var(--color-secondary)',
                    textAlign: column === 'total' ? 'right' : column === 'status' ? 'center' : 'left',
                  }}
                >
                  {t(`purchases.columns.${column}`)}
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
              purchases.map((purchase) => (
                <TableRow
                  key={purchase.id}
                  hover
                  onClick={() => onOpen(purchase)}
                  sx={{ cursor: 'pointer', opacity: purchase.status === 'VOIDED' ? 0.65 : 1 }}
                >
                  <TableCell sx={{ whiteSpace: 'nowrap' }}>{formatDay(purchase.purchase_date)}</TableCell>
                  <TableCell sx={{ maxWidth: 320 }}>
                    <Typography component="div" fontWeight={600} sx={{ minWidth: 0, fontSize: '0.9rem' }}>
                      <TruncatedText text={purchase.supplier?.name ?? '—'} />
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ color: 'var(--color-secondary)' }}>{productsLabel(purchase)}</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                    {formatMoney(purchase.total_amount)}
                  </TableCell>
                  <TableCell align="center">
                    <PurchaseStatusChip status={purchase.status} />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Stack spacing={1} sx={{ display: { xs: 'flex', md: 'none' }, p: 1.5 }}>
        {message ? (
          <Typography align="center" sx={{ py: 6, color: 'var(--color-secondary)' }}>
            {message}
          </Typography>
        ) : (
          purchases.map((purchase) => (
            <Box
              key={purchase.id}
              role="button"
              tabIndex={0}
              onClick={() => onOpen(purchase)}
              onKeyDown={(event) => event.key === 'Enter' && onOpen(purchase)}
              sx={{
                p: 1.5,
                borderRadius: 3,
                border: '1px solid var(--color-line)',
                backgroundColor: 'var(--color-overlay)',
                cursor: 'pointer',
                opacity: purchase.status === 'VOIDED' ? 0.7 : 1,
              }}
            >
              <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={1.5}>
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Typography component="div" fontWeight={700} sx={{ minWidth: 0, fontSize: '0.95rem' }}>
                    <TruncatedText text={purchase.supplier?.name ?? '—'} />
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'var(--color-secondary)', mt: 0.25 }}>
                    {formatDay(purchase.purchase_date)} · {productsLabel(purchase)}
                  </Typography>
                  <Box sx={{ mt: 0.5 }}>
                    <PurchaseStatusChip status={purchase.status} />
                  </Box>
                </Box>
                <Typography fontWeight={800} sx={{ whiteSpace: 'nowrap' }}>
                  {formatMoney(purchase.total_amount)}
                </Typography>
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
