import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Box,
  Chip,
  IconButton,
  MenuItem,
  Paper,
  Select,
  Stack,
  TablePagination,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from '@mui/material'
import RefreshIcon from '@mui/icons-material/Refresh'
import type { Sale } from '../../models/sale'
import type { SaleStatusFilter, ShiftSaleHistory } from '../../hooks/useShiftData'
import { formatMoney } from '../../utils/money'
import { formatDate, formatTime } from '../../utils/date'
import { infoToggleSelectedSx } from '../../constants/styleComponents'
import { TruncatedText } from '../shared/TruncatedText'
import { PaymentMethodIcon } from '../shared/PaymentMethodIcon'
import { ShowActionIcon, VoidActionIcon } from '../shared/ActionIcon'
import { SaleViewModal } from './SaleViewModal'
import { VoidSaleModal } from './VoidSaleModal'

/** Card colours derived from one accent token, so both themes paint the same. */
const tone = (sale: Sale) => {
  const accent = sale.status === 'VOIDED' ? 'var(--color-error-text)' : 'var(--color-success-text)'
  return {
    accent,
    background: `color-mix(in srgb, ${accent} 9%, var(--color-surface))`,
    border: `color-mix(in srgb, ${accent} 22%, transparent)`,
    chipBackground: `color-mix(in srgb, ${accent} 18%, transparent)`,
  }
}

/** Secondary columns go away as the list narrows instead of wrapping: first the status, then the date. */
const WITH_DATE_QUERY = '@container sale-history-row (min-width: 480px)'
const FULL_ROW_QUERY = '@container sale-history-row (min-width: 560px)'

const rowGridSx = {
  display: 'grid',
  alignItems: 'center',
  columnGap: '10px',
  gridTemplateColumns: '28px minmax(0, 1fr) 92px 88px',
  gridTemplateAreas: '"method products total actions"',
  [WITH_DATE_QUERY]: {
    gridTemplateColumns: '28px minmax(0, 1fr) 124px 92px 88px',
    gridTemplateAreas: '"method products date total actions"',
  },
  [FULL_ROW_QUERY]: {
    gridTemplateColumns: '28px minmax(0, 1fr) 136px 92px 72px 88px',
    gridTemplateAreas: '"method products date total status actions"',
  },
}

const statusButtonsSx = {
  '& .MuiToggleButton-root': {
    borderRadius: 999,
    px: 1.25,
    py: 0.25,
    textTransform: 'none',
    fontWeight: 700,
    fontSize: '0.75rem',
    borderColor: 'var(--color-line-strong)',
    color: 'var(--color-secondary)',
    whiteSpace: 'nowrap',
  },
  '& .Mui-selected': infoToggleSelectedSx,
}

const productsOf = (sale: Sale) => sale.items.map((item) => `${item.quantity} × ${item.product_name ?? `#${item.product_id}`}`).join(', ')

const SaleHistoryRow = ({ sale, onView, onVoid }: { sale: Sale; onView: () => void; onVoid: () => void }) => {
  const { t } = useTranslation()
  const colors = tone(sale)
  const statusLabel = sale.status === 'VOIDED' ? t('cashRegister.status.VOIDED') : t('cashRegister.status.VALID')

  return (
    <Box sx={{ containerType: 'inline-size', containerName: 'sale-history-row' }}>
      <Box
        role="group"
        aria-label={`#${sale.id} · ${formatMoney(sale.total_amount)} · ${statusLabel}`}
        sx={{
          ...rowGridSx,
          px: '10px',
          py: '6px',
          borderRadius: '12px',
          border: `1px solid ${colors.border}`,
          borderLeft: `4px solid ${colors.accent}`,
          backgroundColor: colors.background,
        }}
      >
        <Tooltip title={sale.payment_method_name}>
          <Box
            aria-label={sale.payment_method_name}
            sx={{
              gridArea: 'method',
              width: 28,
              height: 28,
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px solid var(--color-line)',
              backgroundColor: 'var(--color-surface)',
              color: 'var(--color-secondary)',
            }}
          >
            <PaymentMethodIcon code={sale.payment_method_code} fontSize="small" />
          </Box>
        </Tooltip>

        <Typography component="div" fontWeight={600} sx={{ gridArea: 'products', minWidth: 0, fontSize: '0.875rem', color: 'var(--color-default)' }}>
          <TruncatedText text={`#${sale.id} · ${productsOf(sale)}`} />
        </Typography>

        <Box
          sx={{
            display: 'none',
            [WITH_DATE_QUERY]: { display: 'flex', justifyContent: 'space-between', gap: '6px' },
            gridArea: 'date',
            minWidth: 0,
            color: 'var(--color-secondary)',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          <Typography variant="caption" noWrap>
            {formatDate(sale.created_at)}
          </Typography>
          <Typography variant="caption" noWrap fontWeight={600}>
            {formatTime(sale.created_at)}
          </Typography>
        </Box>

        <Typography
          fontWeight={800}
          noWrap
          sx={{ gridArea: 'total', fontSize: '0.875rem', textAlign: 'right', color: 'var(--color-default)', fontVariantNumeric: 'tabular-nums' }}
        >
          {formatMoney(sale.total_amount)}
        </Typography>

        <Box sx={{ display: 'none', [FULL_ROW_QUERY]: { display: 'flex', justifyContent: 'center' }, gridArea: 'status' }}>
          <Chip
            size="small"
            label={statusLabel}
            sx={{ height: 18, fontSize: 10, fontWeight: 700, borderRadius: 999, color: colors.accent, backgroundColor: colors.chipBackground }}
          />
        </Box>

        <Box sx={{ gridArea: 'actions', display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 0.5 }}>
          <ShowActionIcon onClick={onView} tooltip={t('cashRegister.history.view')} />
          {sale.status !== 'VOIDED' && <VoidActionIcon onClick={onVoid} tooltip={t('cashRegister.history.void')} />}
        </Box>
      </Box>
    </Box>
  )
}

interface SaleHistoryPanelProps {
  history: ShiftSaleHistory
  /** `buttons` (Todos, Válido, Anulado) in the mobile shift panel; a select elsewhere. */
  statusFilter?: 'select' | 'buttons'
}

/** "Últimas ventas" of the open shift: status filter, refresh, one-line rows and pagination. */
export const SaleHistoryPanel = ({ history, statusFilter = 'select' }: SaleHistoryPanelProps) => {
  const { t } = useTranslation()
  const { rows, pagination, loading, status, changeStatus, changePage, changeRowsPerPage, reload } = history
  const [viewing, setViewing] = useState<Sale | null>(null)
  const [voiding, setVoiding] = useState<Sale | null>(null)

  const statusControl =
    statusFilter === 'buttons' ? (
      <ToggleButtonGroup
        exclusive
        size="small"
        value={status}
        onChange={(_, value: SaleStatusFilter | null) => value && changeStatus(value)}
        sx={statusButtonsSx}
        aria-label={t('cashRegister.status.label')}
      >
        <ToggleButton value="ALL">{t('cashRegister.status.ALL')}</ToggleButton>
        <ToggleButton value="VALID">{t('cashRegister.status.VALID')}</ToggleButton>
        <ToggleButton value="VOIDED">{t('cashRegister.status.VOIDED')}</ToggleButton>
      </ToggleButtonGroup>
    ) : (
      <Select
        size="small"
        value={status}
        onChange={(event) => changeStatus(event.target.value as SaleStatusFilter)}
        aria-label={t('cashRegister.status.label')}
        sx={{ fontSize: '0.85rem', '& .MuiSelect-select': { py: 0.5 } }}
      >
        <MenuItem value="ALL">{t('cashRegister.status.ALL')}</MenuItem>
        <MenuItem value="VALID">{t('cashRegister.status.VALID')}</MenuItem>
        <MenuItem value="VOIDED">{t('cashRegister.status.VOIDED')}</MenuItem>
      </Select>
    )

  return (
    <Paper
      variant="outlined"
      sx={{
        borderRadius: 4,
        borderColor: 'var(--color-line)',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        flex: 1,
        minHeight: 0,
        background: 'var(--color-surface)',
        color: 'var(--color-default)',
        boxShadow: '0 10px 30px rgba(15, 23, 42, 0.06)',
      }}
    >
      <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1} sx={{ px: 2, pt: 1, pb: 1 }}>
        <Stack direction="row" alignItems="baseline" spacing={1} sx={{ minWidth: 0 }}>
          <Typography fontWeight={800} noWrap>
            {t('cashRegister.history.title')}
          </Typography>
          <Typography variant="caption" noWrap sx={{ color: 'var(--color-secondary)' }}>
            {t('cashRegister.history.count', { count: pagination.countRows })}
          </Typography>
        </Stack>
        <Stack direction="row" alignItems="center" spacing={0.5} sx={{ flexShrink: 0 }}>
          {statusControl}
          <Tooltip title={t('cashRegister.history.refresh')}>
            <span>
              <IconButton
                size="small"
                onClick={reload}
                disabled={loading}
                sx={{ color: 'var(--color-default)' }}
                aria-label={t('cashRegister.history.refresh')}
              >
                <RefreshIcon fontSize="small" />
              </IconButton>
            </span>
          </Tooltip>
        </Stack>
      </Stack>

      <Box sx={{ px: 2, pb: 1.5, flex: 1, minHeight: 0, overflowY: 'auto' }} className="custom-scrollbar">
        {loading ? (
          <Typography align="center" sx={{ mt: 6, color: 'var(--color-secondary)' }}>
            {t('cashRegister.loading')}
          </Typography>
        ) : rows.length === 0 ? (
          <Typography align="center" sx={{ mt: 6, color: 'var(--color-secondary)' }}>
            {t('cashRegister.history.empty')}
          </Typography>
        ) : (
          <Stack spacing={0.75}>
            {rows.map((sale) => (
              <SaleHistoryRow key={sale.id} sale={sale} onView={() => setViewing(sale)} onVoid={() => setVoiding(sale)} />
            ))}
          </Stack>
        )}
      </Box>

      <Box sx={{ borderTop: '1px solid var(--color-line)' }}>
        <TablePagination
          component="div"
          count={pagination.countRows}
          page={pagination.page}
          rowsPerPage={pagination.rowsPerPage}
          onPageChange={(_, page) => changePage(page)}
          onRowsPerPageChange={(event) => changeRowsPerPage(parseInt(event.target.value, 10))}
          rowsPerPageOptions={[5, 10, 25]}
          labelRowsPerPage={t('cashRegister.history.rows')}
          labelDisplayedRows={({ from, to, count }) => `${from}–${to} ${t('cashRegister.history.of')} ${count}`}
          sx={{ '& .MuiToolbar-root': { px: 2 } }}
        />
      </Box>

      {viewing && <SaleViewModal sale={viewing} onClose={() => setViewing(null)} />}
      {voiding && <VoidSaleModal sale={voiding} onClose={() => setVoiding(null)} />}
    </Paper>
  )
}
