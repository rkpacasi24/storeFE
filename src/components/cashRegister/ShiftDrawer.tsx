import { useTranslation } from 'react-i18next'
import { Box, ButtonBase, Drawer, IconButton, Typography, useMediaQuery } from '@mui/material'
import CloseIcon from '@mui/icons-material/Close'
import PointOfSaleOutlinedIcon from '@mui/icons-material/PointOfSaleOutlined'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import type { Shift } from '../../models/shift'
import type { ShiftSaleHistory } from '../../hooks/useShiftData'
import { formatTime } from '../../utils/date'
import { drawerBackdropSx, drawerPaperSx, drawerStickyHeaderSx } from '../../constants/styleComponents'
import { ShiftPanelContent } from './ShiftPanelContent'
import { SHORT_QUERY } from './saleScreenQueries'

/** Opens the shift panel on narrow screens; shows when the shift started and how many sales it has. */
export const ShiftDrawerButton = ({ startDatetime, salesCount, onClick }: { startDatetime: string; salesCount: number; onClick: () => void }) => {
  const { t } = useTranslation()
  return (
    <ButtonBase
      onClick={onClick}
      aria-haspopup="dialog"
      className="flex w-full shrink-0 items-center gap-3 rounded-2xl border border-line bg-surface px-3 py-2 text-left"
      sx={{ justifyContent: 'flex-start', '&:hover': { backgroundColor: 'var(--color-raised)' } }}
    >
      <PointOfSaleOutlinedIcon sx={{ color: 'var(--color-brand)' }} />
      <Box className="min-w-0 flex-1">
        <Typography fontWeight={800} noWrap sx={{ fontSize: '0.9rem', color: 'var(--color-default)' }}>
          {t('cashRegister.drawer.button')}
        </Typography>
        <Typography variant="caption" noWrap component="p" sx={{ color: 'var(--color-secondary)' }}>
          {t('cashRegister.drawer.detail', { time: formatTime(startDatetime), count: salesCount })}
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
            <ShiftPanelContent shift={shift} history={history} showDetails compact={compact} statusFilter="buttons" />
          </Box>
        </Box>
      </Box>
    </Drawer>
  )
}
