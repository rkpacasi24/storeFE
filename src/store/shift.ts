import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import type { BalanceItem, PaymentMethod, Shift } from '../models/shift'
import { shiftService } from '../services/shift.service'

interface State {
  /** The store's open shift, with its totals and today's sales; null when there is none. */
  shift: Shift | null
  /** Cash counted at the last close, proposed as the initial balance; null if never closed. */
  lastCloseBalance: BalanceItem[] | null
  /** The shift was closed by someone else while this screen was selling. */
  closedMeanwhile: boolean
  paymentMethods: PaymentMethod[]
  /** True until the first load finishes, so the screen does not flash "open a shift". */
  loading: boolean
  loadError: boolean
  /** Bumped after every sale, void or expense: the lists reload when it changes. */
  version: number
  /** The shift just closed, for the closing summary; cleared when the user goes back to the till. */
  lastClosedShift: Shift | null
  load: () => Promise<void>
  /** Reloads the shift totals and tells the lists to reload. */
  refresh: () => Promise<void>
  /** Reloads the shift totals only: what others sold or spent meanwhile. */
  sync: () => Promise<void>
  setShift: (shift: Shift | null) => void
  setLastClosedShift: (shift: Shift | null) => void
}

export const useShiftStore = create<State>()(
  devtools(
    (set, get) => {
      const apply = ({ shift, lastCloseBalance }: { shift: Shift | null; lastCloseBalance: BalanceItem[] | null }) => {
        const hadShift = get().shift !== null
        set({ shift, lastCloseBalance, closedMeanwhile: get().closedMeanwhile || (hadShift && shift === null) }, false, 'SHIFT_APPLIED')
      }

      return {
        shift: null,
        lastCloseBalance: null,
        closedMeanwhile: false,
        paymentMethods: [],
        loading: true,
        loadError: false,
        version: 0,
        lastClosedShift: null,
        load: async () => {
          set({ loading: true, loadError: false }, false, 'SHIFT_LOAD')
          try {
            const [active, paymentMethods] = await Promise.all([shiftService.active(), shiftService.paymentMethods()])
            set({ ...active, paymentMethods, loading: false, closedMeanwhile: false }, false, 'SHIFT_LOADED')
          } catch {
            set({ loading: false, loadError: true }, false, 'SHIFT_LOAD_FAILED')
          }
        },
        refresh: async () => {
          set({ version: get().version + 1 }, false, 'SHIFT_REFRESH')
          try {
            apply(await shiftService.active())
          } catch {
            /* The previous totals stay on screen; the next action retries. */
          }
        },
        sync: async () => {
          try {
            apply(await shiftService.active())
          } catch {
            /* Same as refresh: the next sync retries. */
          }
        },
        setShift: (shift) => set({ shift, closedMeanwhile: false, version: get().version + 1 }, false, 'SHIFT_SET'),
        setLastClosedShift: (lastClosedShift) => set({ lastClosedShift }, false, 'SHIFT_LAST_CLOSED'),
      }
    },
    { name: 'shift' }
  )
)
