import { useTranslation } from 'react-i18next'
import { Box, Chip, Paper, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, Typography } from '@mui/material'
import type { Company } from '../../models/company'
import { EditActionIcon, RestoreActionIcon, VoidActionIcon } from '../shared/ActionIcon'
import { TruncatedText } from '../shared/TruncatedText'

interface CompanyListProps {
  companies: Company[]
  total: number
  loading: boolean
  page: number
  rowsPerPage: number
  onPageChange: (page: number) => void
  onRowsPerPageChange: (rows: number) => void
  onEdit: (company: Company) => void
  onToggleActive: (company: Company) => void
}

const COLUMNS = ['name', 'status', 'actions'] as const

const StatusChip = ({ company }: { company: Company }) => {
  const { t } = useTranslation()
  const active = !company.deleted_at
  const accent = active ? 'var(--color-success-text)' : 'var(--color-error-text)'
  return (
    <Chip
      size="small"
      label={t(active ? 'companies.active' : 'companies.inactive')}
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

const Actions = ({ company, onEdit, onToggleActive }: { company: Company; onEdit: () => void; onToggleActive: () => void }) => {
  const { t } = useTranslation()
  return (
    <Stack direction="row" spacing={1} justifyContent="center">
      <EditActionIcon
        onClick={onEdit}
        tooltip={company.deleted_at ? t('companies.editInactive') : t('companies.edit')}
        disabled={Boolean(company.deleted_at)}
      />
      {company.deleted_at ? (
        <RestoreActionIcon onClick={onToggleActive} tooltip={t('companies.restore')} />
      ) : (
        <VoidActionIcon onClick={onToggleActive} tooltip={t('companies.deactivate')} />
      )}
    </Stack>
  )
}

export const CompanyList = ({
  companies,
  total,
  loading,
  page,
  rowsPerPage,
  onPageChange,
  onRowsPerPageChange,
  onEdit,
  onToggleActive,
}: CompanyListProps) => {
  const { t } = useTranslation()

  const message = loading ? t('cashRegister.loading') : companies.length === 0 ? t('companies.empty') : null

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
        <Table size="medium" aria-label={t('companies.title')}>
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
                  {t(`companies.columns.${column}`)}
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
              companies.map((company) => (
                <TableRow key={company.id} hover sx={{ opacity: company.deleted_at ? 0.65 : 1 }}>
                  <TableCell sx={{ maxWidth: 400 }}>
                    <Typography component="div" fontWeight={600} sx={{ minWidth: 0, fontSize: '0.9rem' }}>
                      <TruncatedText text={company.name} />
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <StatusChip company={company} />
                  </TableCell>
                  <TableCell>
                    <Actions company={company} onEdit={() => onEdit(company)} onToggleActive={() => onToggleActive(company)} />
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
          companies.map((company) => (
            <Box
              key={company.id}
              sx={{
                p: 1.5,
                borderRadius: 3,
                border: '1px solid var(--color-line)',
                backgroundColor: 'var(--color-overlay)',
                opacity: company.deleted_at ? 0.7 : 1,
              }}
            >
              <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1.5}>
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Typography component="div" fontWeight={700} sx={{ minWidth: 0, fontSize: '0.95rem' }}>
                    <TruncatedText text={company.name} />
                  </Typography>
                  <Box sx={{ mt: 0.5 }}>
                    <StatusChip company={company} />
                  </Box>
                </Box>
                <Actions company={company} onEdit={() => onEdit(company)} onToggleActive={() => onToggleActive(company)} />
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
