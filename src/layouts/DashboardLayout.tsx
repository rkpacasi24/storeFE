import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import LeftNavBar from '../components/navBar/LeftNavBar'
import TopBar from '../components/navBar/TopBar'
import { useLeftNavBarStore } from '../store/leftNavBar'
import { ROUTES } from '../constants/routes'

/** Pages that use the whole width; on desktop the side menu collapses while they are open. */
const FULL_WIDTH_PAGES: string[] = [ROUTES.CASH_REGISTER]

function DashboardLayout() {
  const location = useLocation()
  const isFullWidth = FULL_WIDTH_PAGES.includes(location.pathname)
  const setDesktopMenuOpen = useLeftNavBarStore((state) => state.setDesktopMenuOpen)

  useEffect(() => {
    if (window.innerWidth >= 1024) setDesktopMenuOpen(!isFullWidth)
  }, [isFullWidth, setDesktopMenuOpen])

  return (
    <div className="flex h-screen w-full bg-canvas overflow-hidden font-sans transition-colors">
      <LeftNavBar />

      <div className="flex flex-col flex-1 h-full p-2 sm:p-4 lg:p-6 overflow-hidden min-w-0">
        <TopBar />

        <main
          className={`bg-surface text-default flex-1 overflow-y-auto custom-scrollbar rounded-2xl border border-line transition-colors ${
            isFullWidth ? 'w-full' : 'max-w-[1600px] w-full mx-auto'
          }`}
        >
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default DashboardLayout
