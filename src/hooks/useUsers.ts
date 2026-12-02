import { useCallback, useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import { useTranslation } from 'react-i18next'
import type { User, UserTrashedFilter } from '../models/user'
import { userService } from '../services/user.service'

export interface UserFilters {
  search: string
  role: string
  trashed: UserTrashedFilter
}

const SEARCH_DELAY_MS = 350

/** Paginated user list with its filters; the search waits until the user stops typing. */
export const useUsers = () => {
  const { t } = useTranslation()
  const [filters, setFilters] = useState<UserFilters>({ search: '', role: '', trashed: '' })
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(10)
  const [users, setUsers] = useState<User[]>([])
  const [total, setTotal] = useState(0)
  // Key of the request whose answer is on screen: loading while it differs from the current one.
  const [loadedKey, setLoadedKey] = useState('')
  const [version, setVersion] = useState(0)

  useEffect(() => {
    const timer = setTimeout(() => setSearch(filters.search.trim()), SEARCH_DELAY_MS)
    return () => clearTimeout(timer)
  }, [filters.search])

  const requestKey = JSON.stringify([page, rowsPerPage, search, filters.role, filters.trashed, version])
  const loading = loadedKey !== requestKey

  useEffect(() => {
    // A slow answer for old filters must not overwrite the one for the current ones.
    let active = true
    userService
      .list({ page: page + 1, per_page: rowsPerPage, search, role: filters.role, trashed: filters.trashed })
      .then((result) => {
        if (!active) return
        // Deleting the last row of the last page leaves it empty: step back one page.
        if (result.data.length === 0 && page > 0) {
          setPage(page - 1)
          return
        }
        setUsers(result.data)
        setTotal(result.total)
        setLoadedKey(requestKey)
      })
      .catch(() => {
        if (!active) return
        toast.error(t('users.loadError'))
        setLoadedKey(requestKey)
      })
    return () => {
      active = false
    }
  }, [page, rowsPerPage, search, filters.role, filters.trashed, requestKey, t])

  const changeFilter = <K extends keyof UserFilters>(key: K, value: UserFilters[K]) => {
    setFilters((prev) => ({ ...prev, [key]: value }))
    setPage(0)
  }

  const changeRowsPerPage = (value: number) => {
    setRowsPerPage(value)
    setPage(0)
  }

  const reload = useCallback(() => setVersion((v) => v + 1), [])

  return { users, total, loading, filters, changeFilter, page, setPage, rowsPerPage, changeRowsPerPage, reload }
}
