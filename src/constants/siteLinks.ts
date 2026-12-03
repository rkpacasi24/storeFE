import { ROUTES } from './routes'

export type NavLeaf = {
  kind: 'link'
  text: string
  link: string
  icon: string
}

export type NavGroup = {
  kind: 'group'
  text: string
  icon: string
  children: NavLeaf[]
}

export type NavHeader = {
  kind: 'header'
  text: string
}

export type NavEntry = NavLeaf | NavGroup | NavHeader

const ITEMS = {
  home: { kind: 'link', text: 'home', link: ROUTES.HOME, icon: 'HomeIcon' },
  cashRegister: { kind: 'link', text: 'cashRegister', link: ROUTES.CASH_REGISTER, icon: 'PointOfSaleIcon' },
} satisfies Record<string, NavLeaf>

/** Menu shared by every role. Order matters: the first link is the landing page. */
export const NAV: NavEntry[] = [ITEMS.home, ITEMS.cashRegister]

export const flattenNav = (entries: NavEntry[]): NavLeaf[] =>
  entries.flatMap((entry) => {
    if (entry.kind === 'group') return entry.children
    if (entry.kind === 'link') return [entry]
    return []
  })

export const getFirstRoute = (): string | null => flattenNav(NAV)[0]?.link ?? null
