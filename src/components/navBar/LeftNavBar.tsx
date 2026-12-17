import { type JSX, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { Collapse } from '@mui/material'
import HomeIcon from '@mui/icons-material/Home'
import PointOfSaleIcon from '@mui/icons-material/PointOfSale'
import PeopleIcon from '@mui/icons-material/People'
import Inventory2Icon from '@mui/icons-material/Inventory2'
import CategoryIcon from '@mui/icons-material/Category'
import BusinessIcon from '@mui/icons-material/Business'
import LocalShippingIcon from '@mui/icons-material/LocalShipping'
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong'
import InsightsIcon from '@mui/icons-material/Insights'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight'
import StorefrontIcon from '@mui/icons-material/Storefront'
import { useShallow } from 'zustand/shallow'
import { useTranslation } from 'react-i18next'
import { useLeftNavBarStore } from '../../store/leftNavBar'
import { useAuthStore } from '../../store/auth'
import { type NavGroup, navForRole } from '../../constants/siteLinks'

/** Icons referenced by name from siteLinks. Add new ones here as the menu grows. */
const iconMap: Record<string, JSX.Element> = {
  HomeIcon: <HomeIcon fontSize="small" />,
  PointOfSaleIcon: <PointOfSaleIcon fontSize="small" />,
  PeopleIcon: <PeopleIcon fontSize="small" />,
  Inventory2Icon: <Inventory2Icon fontSize="small" />,
  CategoryIcon: <CategoryIcon fontSize="small" />,
  BusinessIcon: <BusinessIcon fontSize="small" />,
  LocalShippingIcon: <LocalShippingIcon fontSize="small" />,
  ReceiptLongIcon: <ReceiptLongIcon fontSize="small" />,
  InsightsIcon: <InsightsIcon fontSize="small" />,
}

const LG_BREAKPOINT = 1024

export default function LeftNavBar() {
  const [user, store] = useAuthStore(useShallow((state) => [state.user, state.store]))
  const [isMenuOpen, isDesktopMenuOpen, onClose] = useLeftNavBarStore(
    useShallow((state) => [state.isMenuOpen, state.isDesktopMenuOpen, state.onClose])
  )
  const [openSubmenu, setOpenSubmenu] = useState<string | null>(null)
  const { t } = useTranslation()
  const location = useLocation()
  const asPath = '/' + location.pathname.split('/')[1]
  const nav = navForRole(user?.role ?? '')

  /* Opens the group that holds the current page whenever the page changes
     (reload, search jump). Adjusted during render rather than in an effect, so
     there is no extra render with the stale group open. */
  const [syncedPath, setSyncedPath] = useState<string | null>(null)
  if (syncedPath !== asPath) {
    const activeGroup = nav.find((entry): entry is NavGroup => entry.kind === 'group' && entry.children.some((child) => asPath === child.link))
    setSyncedPath(asPath)
    setOpenSubmenu(activeGroup ? activeGroup.text : null)
  }

  const toggleSubmenu = (key: string) => {
    setOpenSubmenu(openSubmenu === key ? null : key)
  }

  const closeOnMobile = () => {
    if (window.innerWidth < LG_BREAKPOINT) onClose()
  }

  return (
    <>
      {isMenuOpen && <div className="fixed inset-0 bg-black/50 z-20 lg:hidden transition-opacity" onClick={onClose} />}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-30 flex flex-col bg-surface transition-all duration-300 ease-in-out shrink-0 ${
          isMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } ${
          isDesktopMenuOpen ? 'w-[275px] lg:ml-2' : 'w-[275px] lg:w-0 lg:opacity-0 lg:overflow-hidden lg:ml-0 lg:border-none'
        } shadow-[4px_0_24px_rgba(0,0,0,0.02)] dark:shadow-[4px_0_24px_rgba(0,0,0,0.25)] border-r border-line rounded-r-3xl my-2 ml-2 h-[calc(100vh-16px)]`}
      >
        <div className="w-[275px] h-full flex flex-col">
          <div className="flex flex-col items-center gap-3 px-8 pt-8 pb-4">
            <div className="w-16 h-16 rounded-2xl bg-green-50 dark:bg-green-950/40 text-green-700 dark:text-green-300 flex items-center justify-center">
              <StorefrontIcon fontSize="large" />
            </div>
            <span className="font-bold tracking-tight text-default text-center">{store?.name?.toLocaleUpperCase()}</span>
          </div>

          <nav className="flex-1 overflow-y-auto px-4 custom-scrollbar">
            <ul className="space-y-1">
              {user &&
                nav.map((data) => {
                  if (data.kind === 'header') {
                    return (
                      <li key={`header-${data.text}`} className="px-2 pt-4 pb-1 first:pt-0">
                        <span className="text-[11px] font-bold text-muted uppercase tracking-wider">{t('navbar.sections.' + data.text)}</span>
                      </li>
                    )
                  }

                  const isActive = data.kind === 'link' ? asPath === data.link : data.children.some((child) => asPath === child.link)
                  const isOpen = openSubmenu === data.text
                  const highlighted = isActive || isOpen

                  return (
                    <li key={data.text} className="relative">
                      {isActive && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-8 bg-green-700 rounded-r-full -ml-4" />}

                      {data.kind === 'link' ? (
                        <Link
                          to={data.link}
                          onClick={closeOnMobile}
                          aria-current={isActive ? 'page' : undefined}
                          className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                            isActive
                              ? 'bg-green-50 dark:bg-green-950/40 text-green-700 dark:text-green-300 font-semibold shadow-sm'
                              : 'text-secondary hover:bg-raised hover:text-default'
                          }`}
                        >
                          <div className={isActive ? 'text-green-700 dark:text-green-300' : 'text-muted'}>{iconMap[data.icon]}</div>
                          <span className="text-sm">{t('navbar.' + data.text)}</span>
                        </Link>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => toggleSubmenu(data.text)}
                            aria-expanded={isOpen}
                            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200 ${
                              highlighted
                                ? 'bg-green-50 dark:bg-green-950/40 text-green-700 dark:text-green-300 font-semibold'
                                : 'text-secondary hover:bg-raised hover:text-default'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <div className={highlighted ? 'text-green-700 dark:text-green-300' : 'text-muted'}>{iconMap[data.icon]}</div>
                              <span className="text-sm">{t('navbar.' + data.text)}</span>
                            </div>
                            {isOpen ? (
                              <ExpandMoreIcon fontSize="small" className={highlighted ? 'text-green-700 dark:text-green-300' : 'text-muted'} />
                            ) : (
                              <KeyboardArrowRightIcon
                                fontSize="small"
                                className={highlighted ? 'text-green-700 dark:text-green-300' : 'text-muted'}
                              />
                            )}
                          </button>
                          <Collapse in={isOpen} timeout="auto" unmountOnExit>
                            <ul className="mt-1 space-y-1 px-3">
                              {data.children.map((child) => {
                                const isChildActive = asPath === child.link
                                return (
                                  <li key={child.text}>
                                    <Link
                                      to={child.link}
                                      onClick={closeOnMobile}
                                      aria-current={isChildActive ? 'page' : undefined}
                                      className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all duration-200 ${
                                        isChildActive
                                          ? 'text-green-700 dark:text-green-300 font-medium bg-green-50/50 dark:bg-green-950/30'
                                          : 'text-secondary hover:text-default hover:bg-raised'
                                      }`}
                                    >
                                      <div className={isChildActive ? 'text-green-700 dark:text-green-300' : 'text-muted'}>{iconMap[child.icon]}</div>
                                      <span className="text-sm">{t('navbar.' + child.text)}</span>
                                    </Link>
                                  </li>
                                )
                              })}
                            </ul>
                          </Collapse>
                        </>
                      )}
                    </li>
                  )
                })}
            </ul>
          </nav>
        </div>
      </aside>
    </>
  )
}
