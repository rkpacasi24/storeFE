import { useState, type MouseEvent } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Box,
  Button,
  ButtonBase,
  CircularProgress,
  IconButton,
  ListItemIcon,
  Menu,
  MenuItem,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from '@mui/material'
import MoreVertIcon from '@mui/icons-material/MoreVert'
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined'
import BlockIcon from '@mui/icons-material/Block'
import RefreshIcon from '@mui/icons-material/Refresh'
import type { Sale } from '../../models/sale'
import type { SaleFilter, ShiftSaleHistory } from '../../hooks/useShiftData'
import { useSessionUser } from '../../hooks/useSessionUser'
import { formatMoney } from '../../utils/money'
import { formatTime } from '../../utils/date'
import { infoToggleSelectedSx } from '../../constants/styleComponents'
import { TruncatedText } from '../shared/TruncatedText'
import { PaymentMethodIcon } from '../shared/PaymentMethodIcon'
import { SaleViewModal } from './SaleViewModal'
import { VoidSaleModal } from './VoidSaleModal'

const filterButtonsSx = {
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

interface SaleHistoryRowProps {
  sale: Sale
  onView: () => void
  onMenu: (event: MouseEvent<HTMLElement>) => void
}

/** One sale: method, number and products, who sold it and when, total and its menu. */
const SaleHistoryRow = ({ sale, onView, onMenu }: SaleHistoryRowProps) => {
  const { t } = useTranslation()
  const voided = sale.status === 'VOIDED'
  const seller = sale.user?.name ?? '—'

  return (
    <Box className="flex items-center gap-2 border-b border-line last:border-b-0" sx={{ py: '6px', opacity: voided ? 0.7 : 1 }}>
      <ButtonBase
        onClick={onView}
        aria-label={t('cashRegister.history.viewSale', { id: sale.id })}
        className="flex min-w-0 flex-1 items-center gap-2 rounded-lg text-left"
        sx={{ justifyContent: 'flex-start', py: '2px', '&:hover': { backgroundColor: 'var(--color-raised)' } }}
      >
        <Tooltip title={sale.payment_method_name}>
          <Box
            aria-label={sale.payment_method_name}
            sx={{
              width: 30,
              height: 30,
              flexShrink: 0,
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px solid var(--color-line)',
              color: 'var(--color-secondary)',
            }}
          >
            <PaymentMethodIcon code={sale.payment_method_code} fontSize="small" />
          </Box>
        </Tooltip>
        <Box className="min-w-0 flex-1">
          <Typography
            component="div"
            fontWeight={700}
            sx={{ fontSize: { xs: '0.95rem', sm: '0.875rem' }, color: 'var(--color-default)', textDecoration: voided ? 'line-through' : 'none' }}
          >
            <TruncatedText text={`#${sale.id} · ${productsOf(sale)}`} />
          </Typography>
          <Typography component="div" noWrap sx={{ fontSize: { xs: '0.825rem', sm: '0.75rem' }, color: 'var(--color-secondary)' }}>
            {seller} · {formatTime(sale.created_at)}
            {voided && (
              <Box
                component="span"
                sx={{
                  ml: 0.75,
                  px: 0.75,
                  borderRadius: 999,
                  fontSize: 10,
                  fontWeight: 700,
                  color: 'var(--color-error-text)',
                  backgroundColor: 'color-mix(in srgb, var(--color-error-text) 15%, transparent)',
                }}
              >
                {t('cashRegister.history.voided')}
              </Box>
            )}
          </Typography>
        </Box>
        <Typography
          fontWeight={800}
          noWrap
          sx={{
            fontSize: { xs: '0.95rem', sm: '0.875rem' },
            color: 'var(--color-default)',
            fontVariantNumeric: 'tabular-nums',
            textDecoration: voided ? 'line-through' : 'none',
          }}
        >
          {formatMoney(sale.total_amount)}
        </Typography>
      </ButtonBase>
      <IconButton size="small" onClick={onMenu} aria-label={t('cashRegister.history.options', { id: sale.id })} aria-haspopup="menu">
        <MoreVertIcon fontSize="small" />
      </IconButton>
    </Box>
  )
}

interface SaleHistoryPanelProps {
  history: ShiftSaleHistory
}

/** "Últimas ventas" of the open shift: Todas / Mías / Anuladas, scrolling and loading more at the end. */
export const SaleHistoryPanel = ({ history }: SaleHistoryPanelProps) => {
  const { t } = useTranslation()
  const session = useSessionUser()
  const { rows, total, loading, loadingMore, hasMore, filter, changeFilter, loadMore, reload } = history
  const [viewing, setViewing] = useState<Sale | null>(null)
  const [voiding, setVoiding] = useState<Sale | null>(null)
  const [menu, setMenu] = useState<{ anchor: HTMLElement; sale: Sale } | null>(null)

  const canVoid = (sale: Sale) => sale.status !== 'VOIDED' && (session.isAdmin || sale.user?.id === session.id)

  return (
    <Box className="flex min-h-0 flex-1 flex-col">
      <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1} sx={{ pb: 0.5 }}>
        <Stack direction="row" alignItems="baseline" spacing={1} sx={{ minWidth: 0 }}>
          <Typography component="h3" fontWeight={800} noWrap sx={{ fontSize: '0.95rem' }}>
            {t('cashRegister.history.title')}
          </Typography>
          <Typography variant="caption" noWrap sx={{ color: 'var(--color-secondary)' }}>
            {t('cashRegister.history.count', { count: total })}
          </Typography>
        </Stack>
        <Stack direction="row" alignItems="center" spacing={0.5} sx={{ flexShrink: 0 }}>
          <ToggleButtonGroup
            exclusive
            size="small"
            value={filter}
            onChange={(_, value: SaleFilter | null) => value && changeFilter(value)}
            sx={filterButtonsSx}
            aria-label={t('cashRegister.history.filter')}
          >
            <ToggleButton value="ALL">{t('cashRegister.history.all')}</ToggleButton>
            <ToggleButton value="MINE">{t('cashRegister.history.mine')}</ToggleButton>
            <ToggleButton value="VOIDED">{t('cashRegister.history.voidedFilter')}</ToggleButton>
          </ToggleButtonGroup>
          <Tooltip title={t('cashRegister.history.refresh')}>
            <span>
              <IconButton size="small" onClick={reload} disabled={loading} aria-label={t('cashRegister.history.refresh')}>
                <RefreshIcon fontSize="small" />
              </IconButton>
            </span>
          </Tooltip>
        </Stack>
      </Stack>

      <Box className="custom-scrollbar min-h-0 flex-1 overflow-y-auto">
        {loading ? (
          <Typography align="center" sx={{ mt: 6, color: 'var(--color-secondary)' }}>
            {t('cashRegister.loading')}
          </Typography>
        ) : rows.length === 0 ? (
          <Typography align="center" sx={{ mt: 6, color: 'var(--color-secondary)' }}>
            {t('cashRegister.history.empty')}
          </Typography>
        ) : (
          <>
            {rows.map((sale) => (
              <SaleHistoryRow
                key={sale.id}
                sale={sale}
                onView={() => setViewing(sale)}
                onMenu={(event) => setMenu({ anchor: event.currentTarget, sale })}
              />
            ))}
            {hasMore && (
              <Box className="flex justify-center py-2">
                <Button size="small" onClick={() => void loadMore()} disabled={loadingMore} sx={{ textTransform: 'none', fontWeight: 700 }}>
                  {loadingMore && <CircularProgress size={14} color="inherit" sx={{ mr: 1 }} />}
                  {t('cashRegister.history.more')}
                </Button>
              </Box>
            )}
          </>
        )}
      </Box>

      <Menu anchorEl={menu?.anchor} open={Boolean(menu)} onClose={() => setMenu(null)}>
        <MenuItem
          onClick={() => {
            setViewing(menu?.sale ?? null)
            setMenu(null)
          }}
        >
          <ListItemIcon>
            <VisibilityOutlinedIcon fontSize="small" />
          </ListItemIcon>
          {t('cashRegister.history.view')}
        </MenuItem>
        {menu && canVoid(menu.sale) && (
          <MenuItem
            onClick={() => {
              setVoiding(menu.sale)
              setMenu(null)
            }}
            sx={{ color: 'var(--color-error-text)' }}
          >
            <ListItemIcon sx={{ color: 'inherit' }}>
              <BlockIcon fontSize="small" />
            </ListItemIcon>
            {t('cashRegister.history.void')}
          </MenuItem>
        )}
      </Menu>

      {viewing && <SaleViewModal sale={viewing} onClose={() => setViewing(null)} />}
      {voiding && <VoidSaleModal sale={voiding} onClose={() => setVoiding(null)} />}
    </Box>
  )
}
