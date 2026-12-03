import { type MouseEvent, useEffect, useMemo, useRef, useState } from 'react'
import { Menu } from '@mui/material'
import MenuIcon from '@mui/icons-material/Menu'
import SearchIcon from '@mui/icons-material/Search'
import { useShallow } from 'zustand/shallow'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { useLeftNavBarStore } from '../../store/leftNavBar'
import { useAuthStore } from '../../store/auth'
import { NAV, flattenNav } from '../../constants/siteLinks'

const NAV_LINKS = flattenNav(NAV)
import UserAvatar from '../shared/UserAvatar'
import ThemeToggleButton from '../shared/ThemeToggleButton'
import UserMenu from './UserMenu'

const LG_BREAKPOINT = 1024

export default function TopBar() {
  const user = useAuthStore((state) => state.user)
  const [onChange, toggleDesktopMenu] = useLeftNavBarStore(useShallow((state) => [state.onChange, state.toggleDesktopMenu]))
  const [anchorElUser, setAnchorElUser] = useState<null | HTMLElement>(null)
  const { t } = useTranslation()
  const navigate = useNavigate()

  const [searchQuery, setSearchQuery] = useState('')
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const searchContainerRef = useRef<HTMLDivElement>(null)

  /* Click outside closes the search results. */
  useEffect(() => {
    const handleClickOutside = (event: globalThis.MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setIsSearchOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return []
    const lowerQuery = searchQuery.toLowerCase()
    return NAV_LINKS.filter((item) =>
      t('navbar.' + item.text)
        .toLowerCase()
        .includes(lowerQuery)
    )
  }, [searchQuery, t])

  const handleSelectResult = (link: string) => {
    navigate(link)
    setSearchQuery('')
    setIsSearchOpen(false)
    searchInputRef.current?.blur()
  }

  const handleOpenUserMenu = (event: MouseEvent<HTMLElement>) => setAnchorElUser(event.currentTarget)
  const handleCloseUserMenu = () => setAnchorElUser(null)

  return (
    <header className="flex items-center justify-between w-full h-14 sm:h-[72px] px-3 sm:px-6 bg-surface rounded-xl sm:rounded-2xl shadow-sm dark:shadow-black/20 mb-3 sm:mb-6 z-10 shrink-0 border border-line">
      <div className="flex items-center gap-2 sm:gap-4 flex-1">
        <button
          type="button"
          aria-label={t('navbar.toggleMenu')}
          onClick={() => {
            if (window.innerWidth < LG_BREAKPOINT) onChange()
            else toggleDesktopMenu()
          }}
          className="p-2 text-secondary hover:bg-raised rounded-lg transition-colors"
        >
          <MenuIcon />
        </button>
        <div className="relative hidden md:flex flex-1 max-w-sm" ref={searchContainerRef}>
          <div className="flex items-center bg-raised px-4 py-2 rounded-xl w-full border border-line focus-within:ring-2 focus-within:ring-green-100 dark:focus-within:ring-green-900 transition-all z-20">
            <SearchIcon className="text-muted mr-2" fontSize="small" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setIsSearchOpen(true)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && searchResults[0]) handleSelectResult(searchResults[0].link)
                if (e.key === 'Escape') setIsSearchOpen(false)
              }}
              placeholder={t('navbar.search')}
              className="bg-transparent border-none outline-none text-sm w-full text-default placeholder:text-muted"
            />
          </div>

          {isSearchOpen && searchQuery.trim() !== '' && (
            <div className="absolute top-[calc(100%+8px)] left-0 right-0 bg-surface rounded-xl shadow-lg border border-line overflow-hidden z-50 py-2">
              {searchResults.length > 0 ? (
                <ul className="max-h-64 overflow-y-auto">
                  {searchResults.map((result) => (
                    <li key={result.link + result.text}>
                      <button
                        type="button"
                        onClick={() => handleSelectResult(result.link)}
                        className="w-full text-left px-4 py-2 hover:bg-green-50 dark:hover:bg-green-950/30 hover:text-green-700 dark:hover:text-green-300 text-sm text-default transition-colors focus:bg-green-50 dark:focus:bg-green-950/30 outline-none"
                      >
                        {t('navbar.' + result.text)}
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="px-4 py-3 text-sm text-secondary text-center">{t('common.noResults')}</div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-3 md:gap-4">
        <ThemeToggleButton />

        <button
          type="button"
          aria-haspopup="menu"
          aria-expanded={Boolean(anchorElUser)}
          className="flex items-center gap-2 sm:gap-3 ml-1 sm:ml-2 cursor-pointer hover:bg-raised p-1 rounded-full sm:pr-4 transition-colors border border-transparent hover:border-line text-left"
          onClick={handleOpenUserMenu}
        >
          <UserAvatar name={user.name} />
          <div className="hidden md:flex flex-col">
            <span className="text-sm font-semibold text-default leading-tight">{user.name}</span>
            <span className="text-xs text-secondary leading-tight mt-0.5">{user.email}</span>
          </div>
        </button>

        <Menu
          sx={{ mt: '45px' }}
          id="menu-appbar"
          anchorEl={anchorElUser}
          anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
          keepMounted
          transformOrigin={{ vertical: 'top', horizontal: 'right' }}
          open={Boolean(anchorElUser)}
          onClose={handleCloseUserMenu}
          slotProps={{
            paper: {
              elevation: 0,
              sx: {
                overflow: 'visible',
                bgcolor: 'var(--color-surface)',
                color: 'var(--color-default)',
                border: '1px solid var(--color-line)',
                filter: 'drop-shadow(0px 10px 28px rgba(15,23,42,0.12))',
                mt: 1.5,
                borderRadius: '16px',
              },
            },
          }}
        >
          <UserMenu onClose={handleCloseUserMenu} />
        </Menu>
      </div>
    </header>
  )
}
