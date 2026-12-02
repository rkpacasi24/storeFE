import { useEffect, useState } from 'react'
import type { Sale } from '../models/sale'
import type { ShiftExpense } from '../models/shift'
import { shiftService } from '../services/shift.service'
import { saleService } from '../services/sale.service'
import { useShiftStore } from '../store/shift'

export type SaleStatusFilter = 'ALL' | 'VALID' | 'VOIDED'

/**
 * Sales of the open shift, one page at a time (page is 0-based, as MUI's pagination).
 * Reloads after every sale, void or expense (the store's `version`).
 */
export const useShiftSaleHistory = (shiftId: number | null) => {
  const version = useShiftStore((state) => state.version)
  const [rows, setRows] = useState<Sale[]>([])
  const [countRows, setCountRows] = useState(0)
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(10)
  const [status, setStatus] = useState<SaleStatusFilter>('ALL')
  const [loading, setLoading] = useState(true)
  const [reloads, setReloads] = useState(0)

  useEffect(() => {
    if (!shiftId) return
    let cancelled = false
    shiftService
      .sales(shiftId, { page: page + 1, per_page: rowsPerPage, status })
      .then((result) => {
        if (cancelled) return
        setRows(result.data)
        setCountRows(result.total)
      })
      .catch(() => undefined)
      .finally(() => !cancelled && setLoading(false))
    return () => {
      cancelled = true
    }
  }, [shiftId, page, rowsPerPage, status, version, reloads])

  return {
    rows,
    loading,
    status,
    pagination: { page, rowsPerPage, countRows },
    changeStatus: (next: SaleStatusFilter) => {
      setStatus(next)
      setPage(0)
    },
    changePage: setPage,
    changeRowsPerPage: (next: number) => {
      setRowsPerPage(next)
      setPage(0)
    },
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
