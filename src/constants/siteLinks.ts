import { ROUTES } from './routes'
import { ROLE_ADMIN } from './roles'

export type NavLeaf = {
  kind: 'link'
  text: string
  link: string
  icon: string
  /** Roles that see the link; every role when left out. */
  roles?: string[]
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
  products: { kind: 'link', text: 'products', link: ROUTES.PRODUCTS, icon: 'Inventory2Icon', roles: [ROLE_ADMIN] },
  categories: { kind: 'link', text: 'categories', link: ROUTES.CATEGORIES, icon: 'CategoryIcon', roles: [ROLE_ADMIN] },
  companies: { kind: 'link', text: 'companies', link: ROUTES.COMPANIES, icon: 'BusinessIcon', roles: [ROLE_ADMIN] },
  suppliers: { kind: 'link', text: 'suppliers', link: ROUTES.SUPPLIERS, icon: 'LocalShippingIcon', roles: [ROLE_ADMIN] },
  purchases: { kind: 'link', text: 'purchases', link: ROUTES.PURCHASES, icon: 'ReceiptLongIcon', roles: [ROLE_ADMIN] },
  reports: { kind: 'link', text: 'reports', link: ROUTES.REPORTS, icon: 'InsightsIcon', roles: [ROLE_ADMIN] },
  users: { kind: 'link', text: 'users', link: ROUTES.USERS, icon: 'PeopleIcon', roles: [ROLE_ADMIN] },
} satisfies Record<string, NavLeaf>

/** Menu of every role; a link with `roles` is shown only to them. Order matters: the first link is the landing page. */
export const NAV: NavEntry[] = [
  ITEMS.home,
  ITEMS.cashRegister,
  ITEMS.reports,
  ITEMS.products,
  ITEMS.purchases,
  ITEMS.categories,
  ITEMS.companies,
  ITEMS.suppliers,
  ITEMS.users,
]

/** The menu `role` sees: links (and group children) of other roles are left out, and empty groups with them. */
export const navForRole = (role: string): NavEntry[] =>
  NAV.flatMap((entry): NavEntry[] => {
    const visible = (leaf: NavLeaf) => !leaf.roles || leaf.roles.includes(role)
    if (entry.kind === 'link') return visible(entry) ? [entry] : []
    if (entry.kind === 'group') {
      const children = entry.children.filter(visible)
      return children.length ? [{ ...entry, children }] : []
    }
    return [entry]
  })

export const flattenNav = (entries: NavEntry[]): NavLeaf[] =>
  entries.flatMap((entry) => {
    if (entry.kind === 'group') return entry.children
    if (entry.kind === 'link') return [entry]
    return []
  })

export const getFirstRoute = (): string | null => flattenNav(NAV)[0]?.link ?? null
