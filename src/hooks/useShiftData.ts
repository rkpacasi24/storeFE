import { useCallback, useEffect, useState } from 'react'
import type { Sale } from '../models/sale'
import type { ShiftExpense } from '../models/shift'
import { shiftService } from '../services/shift.service'
import { saleService } from '../services/sale.service'
import { useShiftStore } from '../store/shift'
import { useAuthStore } from '../store/auth'

export type SaleFilter = 'ALL' | 'MINE' | 'VOIDED'

const PAGE_SIZE = 20

const filterParams = (filter: SaleFilter, userId: number) => (filter === 'MINE' ? { status: 'ALL', user_id: userId } : { status: filter })

/**
 * Sales of the open shift, newest first, one page at a time as the list scrolls.
 * Starts over after every sale, void or expense (the store's `version`); `refreshTop`
 * only brings in the newest ones, keeping what was already scrolled.
 */
export const useShiftSaleHistory = (shiftId: number | null) => {
  const version = useShiftStore((state) => state.version)
  const userId = Number(useAuthStore((state) => state.user.id))
  const [rows, setRows] = useState<Sale[]>([])
  const [total, setTotal] = useState(0)
  const [pages, setPages] = useState(1)
  const [filter, setFilter] = useState<SaleFilter>('ALL')
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [reloads, setReloads] = useState(0)

  useEffect(() => {
    if (!shiftId) return
    let cancelled = false
    shiftService
      .sales(shiftId, { page: 1, per_page: PAGE_SIZE, ...filterParams(filter, userId) })
      .then((result) => {
        if (cancelled) return
        setRows(result.data)
        setTotal(result.total)
        setPages(1)
      })
      .catch(() => undefined)
      .finally(() => !cancelled && setLoading(false))
    return () => {
      cancelled = true
    }
  }, [shiftId, filter, userId, version, reloads])

  const loadMore = useCallback(async () => {
    if (!shiftId || loadingMore || rows.length >= total) return
    setLoadingMore(true)
    try {
      const result = await shiftService.sales(shiftId, { page: pages + 1, per_page: PAGE_SIZE, ...filterParams(filter, userId) })
      setRows((prev) => [...prev, ...result.data.filter((sale) => !prev.some((row) => row.id === sale.id))])
      setTotal(result.total)
      setPages(pages + 1)
    } catch {
      /* The button stays: tapping it again retries. */
    } finally {
      setLoadingMore(false)
    }
  }, [shiftId, loadingMore, rows.length, total, pages, filter, userId])

  const refreshTop = useCallback(async () => {
    if (!shiftId) return
    try {
      const result = await shiftService.sales(shiftId, { page: 1, per_page: PAGE_SIZE, ...filterParams(filter, userId) })
      setRows((prev) => [...result.data, ...prev.filter((row) => !result.data.some((sale) => sale.id === row.id))])
      setTotal(result.total)
    } catch {
      /* The next refresh retries. */
    }
  }, [shiftId, filter, userId])

  return {
    rows,
    total,
    loading,
    loadingMore,
    hasMore: rows.length < total,
    filter,
    changeFilter: (next: SaleFilter) => {
      setFilter(next)
      setLoading(true)
    },
    loadMore,
    refreshTop,
    reload: () => setReloads((n) => n + 1),
  }
}

export type ShiftSaleHistory = ReturnType<typeof useShiftSaleHistory>

/** Every expense of the shift (common ones and refunds) and their totals. */
export const useShiftExpenses = (shiftId: number | null) => {
  const version = useShiftStore((state) => state.version)
  const [expenses, setExpenses] = useState<ShiftExpense[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!shiftId) return
    let cancelled = false
    shiftService
      .expenses(shiftId, { per_page: 100 })
      .then((result) => {
        if (cancelled) return
        setExpenses(result.data)
        setTotal(result.totals.total)
      })
      .catch(() => undefined)
      .finally(() => !cancelled && setLoading(false))
    return () => {
      cancelled = true
    }
  }, [shiftId, version])

  return { expenses, total, loading }
}

/** Sales voided after their shift closed and not given back yet. */
export const usePendingRefunds = () => {
  const version = useShiftStore((state) => state.version)
  const [sales, setSales] = useState<Sale[]>([])

  useEffect(() => {
    let cancelled = false
    saleService
      .pendingRefunds()
      .then((result) => !cancelled && setSales(result.data))
      .catch(() => undefined)
    return () => {
      cancelled = true
    }
  }, [version])

  return sales
}
