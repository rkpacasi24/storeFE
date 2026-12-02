import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import type { PaymentMethod, Shift } from '../models/shift'
import { shiftService } from '../services/shift.service'

interface State {
  /** The open shift of the session user, with its totals; null when there is none. */
  shift: Shift | null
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
  setShift: (shift: Shift | null) => void
  setLastClosedShift: (shift: Shift | null) => void
}

export const useShiftStore = create<State>()(
  devtools(
    (set, get) => ({
      shift: null,
      paymentMethods: [],
      loading: true,
      loadError: false,
      version: 0,
      lastClosedShift: null,
      load: async () => {
        set({ loading: true, loadError: false }, false, 'SHIFT_LOAD')
        try {
          const [shift, paymentMethods] = await Promise.all([
            shiftService.active(),
            shiftService.paymentMethods(),
          ])
          set({ shift, paymentMethods, loading: false }, false, 'SHIFT_LOADED')
        } catch {
          set({ loading: false, loadError: true }, false, 'SHIFT_LOAD_FAILED')
        }
      },
      refresh: async () => {
        set({ version: get().version + 1 }, false, 'SHIFT_REFRESH')
        try {
          set({ shift: await shiftService.active() }, false, 'SHIFT_REFRESHED')
        } catch {
          /* The previous totals stay on screen; the next action retries. */
        }
      },
      setShift: (shift) => set({ shift, version: get().version + 1 }, false, 'SHIFT_SET'),
      setLastClosedShift: (lastClosedShift) => set({ lastClosedShift }, false, 'SHIFT_LAST_CLOSED'),
    }),
    { name: 'shift' }
  )
)
