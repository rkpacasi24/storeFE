import { ROLE_ADMIN, ROLE_GATE, ROLE_BOX_OFFICE } from './roles'
import { ROUTES } from './routes'

export type NavItem = {
  text: string
  link?: string
  icon?: string
  roles: string[]
  children?: NavItem[]
}

export const nav: NavItem[] = [
  { text: 'home', link: ROUTES.HOME, roles: [ROLE_ADMIN, ROLE_GATE, ROLE_BOX_OFFICE] },
]

export const getFirstRoute = (role: string): string | null => {
  const firstRoute = nav.find((item) => item.roles.includes(role))
  return firstRoute?.link ?? null
}
