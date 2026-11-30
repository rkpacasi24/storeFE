import { create } from 'zustand'
import { persist, devtools } from 'zustand/middleware'

interface State {
  /** Mobile drawer (< lg). */
  isMenuOpen: boolean
  /** Desktop sidebar (>= lg), collapsed to zero width when false. */
  isDesktopMenuOpen: boolean
  onChange: () => void
  onClose: () => void
  toggleDesktopMenu: () => void
  setDesktopMenuOpen: (isOpen: boolean) => void
}

export const useLeftNavBarStore = create<State>()(
  devtools(
    persist(
      (set, get) => ({
        isMenuOpen: false,
        isDesktopMenuOpen: true,
        onChange: () => set({ isMenuOpen: !get().isMenuOpen }, false, 'UI'),
        onClose: () => set({ isMenuOpen: false }, false, 'UI'),
        toggleDesktopMenu: () => set({ isDesktopMenuOpen: !get().isDesktopMenuOpen }, false, 'UI'),
        setDesktopMenuOpen: (isOpen: boolean) => set({ isDesktopMenuOpen: isOpen }, false, 'UI'),
      }),
      {
        name: 'leftNavBar',
        /* The mobile drawer must start closed after a reload. */
        partialize: (state) => ({ isDesktopMenuOpen: state.isDesktopMenuOpen }),
      }
    )
  )
)
