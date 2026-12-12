import { useTranslation } from 'react-i18next'
import {
  Box,
  Chip,
  Link,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Typography,
} from '@mui/material'
import PhoneIcon from '@mui/icons-material/Phone'
import type { Supplier } from '../../models/supplier'
import { EditActionIcon, RestoreActionIcon, VoidActionIcon } from '../shared/ActionIcon'
import { TruncatedText } from '../shared/TruncatedText'

interface SupplierListProps {
  suppliers: Supplier[]
  total: number
  loading: boolean
  page: number
  rowsPerPage: number
  onPageChange: (page: number) => void
  onRowsPerPageChange: (rows: number) => void
  onEdit: (supplier: Supplier) => void
  onToggleActive: (supplier: Supplier) => void
}

const COLUMNS = ['name', 'phone', 'status', 'actions'] as const

const StatusChip = ({ supplier }: { supplier: Supplier }) => {
  const { t } = useTranslation()
  const active = !supplier.deleted_at
  const accent = active ? 'var(--color-success-text)' : 'var(--color-error-text)'
  return (
    <Chip
      size="small"
      label={t(active ? 'suppliers.active' : 'suppliers.inactive')}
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

const PhoneLink = ({ phone }: { phone: string | null }) => {
  const { t } = useTranslation()
  if (!phone)
    return (
      <Box component="span" sx={{ color: 'var(--color-muted)' }}>
        {t('suppliers.noPhone')}
      </Box>
    )
  return (
    <Link
      href={`tel:${phone.replace(/[\s-]/g, '')}`}
      underline="hover"
      sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, color: 'inherit' }}
    >
      <PhoneIcon sx={{ fontSize: 16 }} />
      {phone}
    </Link>
  )
}

const Actions = ({ supplier, onEdit, onToggleActive }: { supplier: Supplier; onEdit: () => void; onToggleActive: () => void }) => {
  const { t } = useTranslation()
  return (
    <Stack direction="row" spacing={1} justifyContent="center">
      <EditActionIcon
        onClick={onEdit}
        tooltip={supplier.deleted_at ? t('suppliers.editInactive') : t('suppliers.edit')}
        disabled={Boolean(supplier.deleted_at)}
      />
      {supplier.deleted_at ? (
        <RestoreActionIcon onClick={onToggleActive} tooltip={t('suppliers.restore')} />
      ) : (
        <VoidActionIcon onClick={onToggleActive} tooltip={t('suppliers.deactivate')} />
      )}
    </Stack>
  )
}

export const SupplierList = ({
  suppliers,
  total,
  loading,
  page,
  rowsPerPage,
  onPageChange,
  onRowsPerPageChange,
  onEdit,
  onToggleActive,
}: SupplierListProps) => {
  const { t } = useTranslation()

  const message = loading ? t('cashRegister.loading') : suppliers.length === 0 ? t('suppliers.empty') : null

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
        <Table size="medium" aria-label={t('suppliers.title')}>
          <TableHead>
            <TableRow>
              {COLUMNS.map((column) => (
                <TableCell
                  key={column}
                  sx={{
                    fontWeight: 700,
                    color: 'var(--color-secondary)',
                    textAlign: column === 'name' || column === 'phone' ? 'left' : 'center',
                    width: column === 'status' || column === 'actions' ? 160 : 'auto',
                  }}
                >
                  {t(`suppliers.columns.${column}`)}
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
              suppliers.map((supplier) => (
                <TableRow key={supplier.id} hover sx={{ opacity: supplier.deleted_at ? 0.65 : 1 }}>
                  <TableCell sx={{ maxWidth: 360 }}>
                    <Typography component="div" fontWeight={600} sx={{ minWidth: 0, fontSize: '0.9rem' }}>
                      <TruncatedText text={supplier.name} />
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ whiteSpace: 'nowrap', color: 'var(--color-secondary)' }}>
                    <PhoneLink phone={supplier.phone} />
                  </TableCell>
                  <TableCell align="center">
                    <StatusChip supplier={supplier} />
                  </TableCell>
                  <TableCell>
                    <Actions supplier={supplier} onEdit={() => onEdit(supplier)} onToggleActive={() => onToggleActive(supplier)} />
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
          suppliers.map((supplier) => (
            <Box
              key={supplier.id}
              sx={{
                p: 1.5,
                borderRadius: 3,
                border: '1px solid var(--color-line)',
                backgroundColor: 'var(--color-overlay)',
                opacity: supplier.deleted_at ? 0.7 : 1,
              }}
            >
              <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1.5}>
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Typography component="div" fontWeight={700} sx={{ minWidth: 0, fontSize: '0.95rem' }}>
                    <TruncatedText text={supplier.name} />
                  </Typography>
                  <Typography component="div" variant="body2" sx={{ color: 'var(--color-secondary)', mt: 0.25 }}>
                    <PhoneLink phone={supplier.phone} />
                  </Typography>
                  <Box sx={{ mt: 0.5 }}>
                    <StatusChip supplier={supplier} />
                  </Box>
                </Box>
                <Actions supplier={supplier} onEdit={() => onEdit(supplier)} onToggleActive={() => onToggleActive(supplier)} />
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
