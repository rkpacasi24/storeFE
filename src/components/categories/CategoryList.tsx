import { useTranslation } from 'react-i18next'
import { Box, Chip, Paper, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, Typography } from '@mui/material'
import type { Category } from '../../models/category'
import { EditActionIcon, RestoreActionIcon, VoidActionIcon } from '../shared/ActionIcon'
import { TruncatedText } from '../shared/TruncatedText'

interface CategoryListProps {
  categories: Category[]
  total: number
  loading: boolean
  page: number
  rowsPerPage: number
  onPageChange: (page: number) => void
  onRowsPerPageChange: (rows: number) => void
  onEdit: (category: Category) => void
  onToggleActive: (category: Category) => void
}

const COLUMNS = ['name', 'status', 'actions'] as const

const StatusChip = ({ category }: { category: Category }) => {
  const { t } = useTranslation()
  const active = !category.deleted_at
  const accent = active ? 'var(--color-success-text)' : 'var(--color-error-text)'
  return (
    <Chip
      size="small"
      label={t(active ? 'categories.active' : 'categories.inactive')}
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

const Actions = ({ category, onEdit, onToggleActive }: { category: Category; onEdit: () => void; onToggleActive: () => void }) => {
  const { t } = useTranslation()
  return (
    <Stack direction="row" spacing={1} justifyContent="center">
      <EditActionIcon
        onClick={onEdit}
        tooltip={category.deleted_at ? t('categories.editInactive') : t('categories.edit')}
        disabled={Boolean(category.deleted_at)}
      />
      {category.deleted_at ? (
        <RestoreActionIcon onClick={onToggleActive} tooltip={t('categories.restore')} />
      ) : (
        <VoidActionIcon onClick={onToggleActive} tooltip={t('categories.deactivate')} />
      )}
    </Stack>
  )
}

export const CategoryList = ({
  categories,
  total,
  loading,
  page,
  rowsPerPage,
  onPageChange,
  onRowsPerPageChange,
  onEdit,
  onToggleActive,
}: CategoryListProps) => {
  const { t } = useTranslation()

  const message = loading ? t('cashRegister.loading') : categories.length === 0 ? t('categories.empty') : null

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
        <Table size="medium" aria-label={t('categories.title')}>
          <TableHead>
            <TableRow>
              {COLUMNS.map((column) => (
                <TableCell
                  key={column}
                  sx={{
                    fontWeight: 700,
                    color: 'var(--color-secondary)',
                    textAlign: column === 'name' ? 'left' : 'center',
                    width: column === 'name' ? 'auto' : 160,
                  }}
                >
                  {t(`categories.columns.${column}`)}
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
              categories.map((category) => (
                <TableRow key={category.id} hover sx={{ opacity: category.deleted_at ? 0.65 : 1 }}>
                  <TableCell sx={{ maxWidth: 400 }}>
                    <Typography component="div" fontWeight={600} sx={{ minWidth: 0, fontSize: '0.9rem' }}>
                      <TruncatedText text={category.name} />
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <StatusChip category={category} />
                  </TableCell>
                  <TableCell>
                    <Actions category={category} onEdit={() => onEdit(category)} onToggleActive={() => onToggleActive(category)} />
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
          categories.map((category) => (
            <Box
              key={category.id}
              sx={{
                p: 1.5,
                borderRadius: 3,
                border: '1px solid var(--color-line)',
                backgroundColor: 'var(--color-overlay)',
                opacity: category.deleted_at ? 0.7 : 1,
              }}
            >
              <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1.5}>
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Typography component="div" fontWeight={700} sx={{ minWidth: 0, fontSize: '0.95rem' }}>
                    <TruncatedText text={category.name} />
                  </Typography>
                  <Box sx={{ mt: 0.5 }}>
                    <StatusChip category={category} />
                  </Box>
                </Box>
                <Actions category={category} onEdit={() => onEdit(category)} onToggleActive={() => onToggleActive(category)} />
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
