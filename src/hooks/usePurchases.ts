import { useCallback, useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import { useTranslation } from 'react-i18next'
import type { Purchase } from '../models/purchase'
import { purchaseService } from '../services/purchase.service'

export interface PurchaseFilters {
  supplierId: string
  from: string
  to: string
}

export const usePurchases = () => {
  const { t } = useTranslation()
  const [filters, setFilters] = useState<PurchaseFilters>({ supplierId: '', from: '', to: '' })
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(10)
  const [purchases, setPurchases] = useState<Purchase[]>([])
  const [total, setTotal] = useState(0)
  // Loading while the answer on screen belongs to another request.
  const [loadedKey, setLoadedKey] = useState('')
  const [version, setVersion] = useState(0)

  // A half-typed range (to before from) waits instead of asking the backend.
  const validRange = !filters.from || !filters.to || filters.from <= filters.to
  const requestKey = JSON.stringify([page, rowsPerPage, filters, version])
  const loading = validRange && loadedKey !== requestKey

  useEffect(() => {
    if (!validRange) return
    // A slow answer for old filters must not overwrite the current one.
    let active = true
    purchaseService
      .list({ page: page + 1, per_page: rowsPerPage, supplier_id: filters.supplierId, from: filters.from, to: filters.to })
      .then((result) => {
        if (!active) return
        setPurchases(result.data)
        setTotal(result.total)
        setLoadedKey(requestKey)
      })
      .catch(() => {
        if (!active) return
        toast.error(t('purchases.loadError'))
        setLoadedKey(requestKey)
      })
    return () => {
      active = false
    }
  }, [page, rowsPerPage, filters, validRange, requestKey, t])

  const changeFilter = <K extends keyof PurchaseFilters>(key: K, value: PurchaseFilters[K]) => {
    setFilters((prev) => ({ ...prev, [key]: value }))
    setPage(0)
  }

  const changeRowsPerPage = (value: number) => {
    setRowsPerPage(value)
    setPage(0)
  }

  const reload = useCallback(() => setVersion((v) => v + 1), [])

  return { purchases, total, loading, validRange, filters, changeFilter, page, setPage, rowsPerPage, changeRowsPerPage, reload }
}
