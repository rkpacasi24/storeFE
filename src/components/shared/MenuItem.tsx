import type { ReactNode } from 'react'

interface MenuItemProps {
  icon: ReactNode
  label: string
  onClick?: () => void
}

export const MenuItem = ({ icon, label, onClick }: MenuItemProps) => (
  <button
    type="button"
    onClick={onClick}
    className="w-full flex items-center px-2 py-1.5 rounded-md cursor-pointer text-sm transition-colors hover:bg-raised text-default text-left"
  >
    <span className="mr-2 text-secondary flex">{icon}</span>
    <span>{label}</span>
  </button>
)
