import { useTranslation } from 'react-i18next'
import { Box, ButtonBase, Chip, Drawer, IconButton, Typography, useMediaQuery } from '@mui/material'
import CloseIcon from '@mui/icons-material/Close'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import type { Shift } from '../../models/shift'
import type { ShiftSaleHistory } from '../../hooks/useShiftData'
import { formatMoney } from '../../utils/money'
import { drawerBackdropSx, drawerPaperSx, drawerStickyHeaderSx } from '../../constants/styleComponents'
import { ShiftPanelContent } from './ShiftPanelContent'
import { SHORT_QUERY } from './saleScreenQueries'

/** The shift as a bar above the sale on narrow screens: money in the drawer and today's sales; opens the detail. */
export const ShiftDrawerButton = ({ shift, onClick }: { shift: Shift; onClick: () => void }) => {
  const { t } = useTranslation()
  return (
    <ButtonBase
      onClick={onClick}
      aria-haspopup="dialog"
      className="flex w-full shrink-0 items-center gap-3 rounded-2xl border border-line bg-surface px-3 py-2 text-left"
      sx={{ justifyContent: 'flex-start', '&:hover': { backgroundColor: 'var(--color-raised)' } }}
    >
      <Chip
        size="small"
        label={t('cashRegister.shift.open')}
        sx={{ height: 20, fontSize: 11, fontWeight: 700, color: 'var(--color-success-text)', backgroundColor: 'var(--color-success-bg)' }}
      />
      <Box className="min-w-0 flex-1">
        <Typography fontWeight={800} noWrap sx={{ fontSize: { xs: '1.05rem', sm: '0.95rem' }, color: 'var(--color-default)' }}>
          {t('cashRegister.drawer.money', { amount: formatMoney(shift.totals?.expected ?? 0) })}
        </Typography>
        <Typography noWrap component="p" sx={{ fontSize: { xs: '0.875rem', sm: '0.8rem' }, color: 'var(--color-secondary)' }}>
          {t('cashRegister.drawer.today', { amount: formatMoney(shift.today?.sales.total ?? 0) })}
        </Typography>
      </Box>
      <ChevronRightIcon sx={{ color: 'var(--color-secondary)' }} />
    </ButtonBase>
  )
}

interface ShiftDrawerProps {
  open: boolean
  onClose: () => void
  shift: Shift
  history: ShiftSaleHistory
  compact?: boolean
}

/** The shift column of the wide layout, as a side panel for tablets in portrait and phones. */
export const ShiftDrawer = ({ open, onClose, shift, history, compact = false }: ShiftDrawerProps) => {
  const { t } = useTranslation()
  const isShort = useMediaQuery(SHORT_QUERY, { noSsr: true })

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      slotProps={{
        paper: {
          sx: { ...drawerPaperSx, width: { xs: '100%', sm: 'min(720px, 100%)' }, maxWidth: '100%' },
          'aria-label': t('cashRegister.drawer.button'),
        } as object,
        backdrop: { sx: drawerBackdropSx },
      }}
    >
      <Box className="flex h-full min-h-0 flex-col" sx={{ backgroundColor: 'var(--color-surface)', color: 'var(--color-default)' }}>
        <Box sx={{ ...drawerStickyHeaderSx, px: 2, py: 1 }} className="flex shrink-0 items-center justify-between gap-2">
          <Typography fontWeight={800} noWrap>
            {t('cashRegister.drawer.button')}
          </Typography>
          <IconButton size="small" aria-label={t('cashRegister.drawer.close')} onClick={onClose}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>
        <Box className={isShort ? 'min-h-0 flex-1 overflow-y-auto p-3' : 'flex min-h-0 flex-1 flex-col gap-3 p-3'}>
          <Box className={isShort ? 'flex flex-col gap-3' : 'contents'}>
            <ShiftPanelContent shift={shift} history={history} compact={compact} />
          </Box>
        </Box>
      </Box>
    </Drawer>
  )
}
