import { useCallback, useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import { useTranslation } from 'react-i18next'
import type { Supplier, SupplierTrashedFilter } from '../models/supplier'
import { supplierService } from '../services/supplier.service'

export interface SupplierFilters {
  search: string
  trashed: SupplierTrashedFilter
}

const SEARCH_DELAY_MS = 350

export const useSuppliers = () => {
  const { t } = useTranslation()
  const [filters, setFilters] = useState<SupplierFilters>({ search: '', trashed: '' })
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(10)
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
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
    supplierService
      .list({ page: page + 1, per_page: rowsPerPage, search, trashed: filters.trashed })
      .then((result) => {
        if (!active) return
        // Deactivating the last row of the last page leaves it empty.
        if (result.data.length === 0 && page > 0) {
          setPage(page - 1)
          return
        }
        setSuppliers(result.data)
        setTotal(result.total)
        setLoadedKey(requestKey)
      })
      .catch(() => {
        if (!active) return
        toast.error(t('suppliers.loadError'))
        setLoadedKey(requestKey)
      })
    return () => {
      active = false
    }
  }, [page, rowsPerPage, search, filters.trashed, requestKey, t])

  const changeFilter = <K extends keyof SupplierFilters>(key: K, value: SupplierFilters[K]) => {
    setFilters((prev) => ({ ...prev, [key]: value }))
    setPage(0)
  }

  const changeRowsPerPage = (value: number) => {
    setRowsPerPage(value)
    setPage(0)
  }

  const reload = useCallback(() => setVersion((v) => v + 1), [])

  return { suppliers, total, loading, filters, changeFilter, page, setPage, rowsPerPage, changeRowsPerPage, reload }
}
