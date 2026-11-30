import { Outlet } from 'react-router'
import LeftNavBar from '../components/navBar/LeftNavBar'
import TopBar from '../components/navBar/TopBar'

function DashboardLayout() {
  return (
    <div className="flex h-screen w-full bg-canvas overflow-hidden font-sans transition-colors">
      <LeftNavBar />

      <div className="flex flex-col flex-1 h-full p-4 lg:p-6 overflow-hidden min-w-0">
        <TopBar />

        <main className="bg-surface text-default flex-1 overflow-y-auto custom-scrollbar rounded-2xl border border-line transition-colors max-w-[1600px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default DashboardLayout
