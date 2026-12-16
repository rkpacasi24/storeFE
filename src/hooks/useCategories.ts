import { useCallback, useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import { useTranslation } from 'react-i18next'
import type { Category, CategoryTrashedFilter } from '../models/category'
import { categoryService } from '../services/category.service'

export interface CategoryFilters {
  search: string
  trashed: CategoryTrashedFilter
}

const SEARCH_DELAY_MS = 350

export const useCategories = () => {
  const { t } = useTranslation()
  const [filters, setFilters] = useState<CategoryFilters>({ search: '', trashed: '' })
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(10)
  const [categories, setCategories] = useState<Category[]>([])
  const [total, setTotal] = useState(0)
  // Loading while the answer on screen belongs to another request.
  const [loadedKey, setLoadedKey] = useState('')
  const [version, setVersion] = useState(0)

  useEffect(() => {
    const timer = setTimeout(() => setSearch(filters.search.trim()), SEARCH_DELAY_MS)
    return () => clearTimeout(timer)
  }, [filters.search])

  const requestKey = JSON.stringify([page, rowsPerPage, search, filters.trashed, version])
  const loading = loadedKey !== requestKey

  useEffect(() => {
    // A slow answer for old filters must not overwrite the current one.
    let active = true
    categoryService
      .list({ page: page + 1, per_page: rowsPerPage, search, trashed: filters.trashed })
      .then((result) => {
        if (!active) return
        // Deactivating the last row of the last page leaves it empty.
        if (result.data.length === 0 && page > 0) {
          setPage(page - 1)
          return
        }
        setCategories(result.data)
        setTotal(result.total)
        setLoadedKey(requestKey)
      })
      .catch(() => {
        if (!active) return
        toast.error(t('categories.loadError'))
        setLoadedKey(requestKey)
      })
    return () => {
      active = false
    }
  }, [page, rowsPerPage, search, filters.trashed, requestKey, t])

  const changeFilter = <K extends keyof CategoryFilters>(key: K, value: CategoryFilters[K]) => {
    setFilters((prev) => ({ ...prev, [key]: value }))
    setPage(0)
  }

  const changeRowsPerPage = (value: number) => {
    setRowsPerPage(value)
    setPage(0)
  }

  const reload = useCallback(() => setVersion((v) => v + 1), [])

  return { categories, total, loading, filters, changeFilter, page, setPage, rowsPerPage, changeRowsPerPage, reload }
}
