import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useShallow } from 'zustand/shallow'
import { Box, Button, CircularProgress, Typography, useMediaQuery } from '@mui/material'
import { useShiftStore } from '../store/shift'
import { useCart } from '../hooks/useCart'
import { useShiftSaleHistory } from '../hooks/useShiftData'
import { ShiftOpenOverlay } from '../components/cashRegister/ShiftOpenOverlay'
import { ProductSearchPanel } from '../components/cashRegister/ProductSearchPanel'
import { SaleCartTable } from '../components/cashRegister/SaleCartTable'
import { ShiftPanelContent } from '../components/cashRegister/ShiftPanelContent'
import { ShiftDrawer, ShiftDrawerButton } from '../components/cashRegister/ShiftDrawer'
import { ShiftCloseSummary } from '../components/cashRegister/ShiftCloseSummary'
import { PHONE_QUERY, SHORT_QUERY, TWO_COLUMNS_QUERY } from '../components/cashRegister/saleScreenQueries'
import { secondaryOutlinedBtnSx } from '../constants/styleComponents'

const SYNC_INTERVAL_MS = 30_000

const columnClass = 'flex min-h-0 flex-col gap-3 rounded-3xl border border-line bg-surface p-3 shadow-lg dark:shadow-black/20'

/**
 * The cash register, laid out like the gym's sale screen: two equal columns from 1024 px
 * (sale | shift) and, below that, one column with the shift in a side panel. On screens
 * 600 px tall or more the page never scrolls, only the cart body and the sale list do.
 */
export const CashRegisterPage = () => {
  const { t } = useTranslation()
  const [shift, loading, loadError, load, sync, lastClosedShift, setLastClosedShift] = useShiftStore(
    useShallow((state) => [state.shift, state.loading, state.loadError, state.load, state.sync, state.lastClosedShift, state.setLastClosedShift])
  )
  const cart = useCart()
  const history = useShiftSaleHistory(shift?.id ?? null)
  const isTwoColumns = useMediaQuery(TWO_COLUMNS_QUERY, { noSsr: true })
  const isPhone = useMediaQuery(PHONE_QUERY, { noSsr: true })
  const isShort = useMediaQuery(SHORT_QUERY, { noSsr: true })
  const fitHeight = isShort ? '' : 'h-full min-h-0 overflow-hidden'
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)

  useEffect(() => {
    void load()
  }, [load])

  // The register is shared: what the others sell or spend shows up without reloading.
  const { refreshTop } = history
  useEffect(() => {
    const tick = () => {
      if (document.visibilityState !== 'visible') return
      void sync()
      void refreshTop()
    }
    const timer = setInterval(tick, SYNC_INTERVAL_MS)
    document.addEventListener('visibilitychange', tick)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [sync, refreshTop])

  // The panel only exists in one column: closing it when the layout widens keeps it
  // from reopening on its own when the screen narrows again.
  const [wasTwoColumns, setWasTwoColumns] = useState(isTwoColumns)
  if (wasTwoColumns !== isTwoColumns) {
    setWasTwoColumns(isTwoColumns)
    if (isTwoColumns) setIsDrawerOpen(false)
  }

  if (lastClosedShift) {
    return (
      <ShiftCloseSummary
        shift={lastClosedShift}
        onDone={() => {
          setLastClosedShift(null)
          // Reads the count just made, to propose it when the next shift opens.
          void load()
        }}
      />
    )
  }

  if (loading) {
    return (
      <Box className="flex h-full items-center justify-center p-8">
        <CircularProgress />
      </Box>
    )
  }

  if (loadError) {
    return (
      <Box className="flex flex-col items-center gap-3 p-8 text-center">
        <Typography sx={{ color: 'var(--color-error-text)' }}>{t('cashRegister.loadError')}</Typography>
        <Button variant="outlined" onClick={() => void load()} sx={secondaryOutlinedBtnSx}>
          {t('cashRegister.retry')}
        </Button>
      </Box>
    )
  }

  if (!shift) return <ShiftOpenOverlay />

  const saleColumn = (
    <Box component="section" aria-label={t('cashRegister.saleColumn')} className={`${columnClass} ${isShort ? '' : 'h-full'}`}>
      <Box className="shrink-0">
        <ProductSearchPanel cart={cart.lines} onAdd={cart.add} />
      </Box>
      <SaleCartTable cart={cart} />
    </Box>
  )

  if (!isTwoColumns) {
    return (
      <div className={`flex w-full flex-col gap-2 bg-canvas p-2 transition-colors sm:p-3 ${fitHeight}`}>
        <ShiftDrawerButton shift={shift} onClick={() => setIsDrawerOpen(true)} />
        <div className={`flex flex-col ${isShort ? '' : 'min-h-0 flex-1'}`}>{saleColumn}</div>
        <ShiftDrawer open={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} shift={shift} history={history} compact={isPhone} />
      </div>
    )
  }

  return (
    <div className={`w-full bg-canvas p-3 transition-colors ${fitHeight}`}>
      <div className={`grid grid-cols-12 gap-3 ${fitHeight}`}>
        <div className="col-span-6 min-h-0">{saleColumn}</div>
        <Box component="section" aria-label={t('cashRegister.shiftColumn')} className={`col-span-6 ${isShort ? '' : 'h-full'} ${columnClass}`}>
          <ShiftPanelContent shift={shift} history={history} />
        </Box>
      </div>
    </div>
  )
}
