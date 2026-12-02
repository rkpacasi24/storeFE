export type ShiftStatus = 'OPEN' | 'CLOSED'

export interface PaymentMethod {
  code: string
  name: string
}

export interface BalanceItem {
  payment_method_code: string
  amount: number
}

/** Money of the shift for one payment method: expected = initial + sales - expenses - refunds. */
export interface MethodTotals {
  payment_method_code: string
  initial: number
  sales: number
  expenses: number
  refunds: number
  expected: number
}

export interface ShiftTotals {
  by_method: MethodTotals[]
  initial: number
  sales: number
  expenses: number
  refunds: number
  expected: number
  voided_sales: { count: number; total: number }
}

export interface Reconciliation {
  payment_method_code: string
  system_calculated_amount: number
  physical_reported_amount: number
  /** physical - system: negative means money is missing. */
  discrepancy: number
  adjustment_reason: string | null
}

export interface Shift {
  id: number
  status: ShiftStatus
  start_datetime: string
  end_datetime: string | null
  initial_balance: BalanceItem[]
  total_discrepancy: number
  has_discrepancy: boolean
  closing_notes: string | null
  user?: { id: number; name: string }
  totals?: ShiftTotals
  reconciliations?: Reconciliation[]
}

export interface ShiftExpense {
  id: number
  shift_id: number
  payment_method_code: string
  amount: number
  description: string
  is_refund: boolean
  sale_void_id: number | null
  sale_id: number | null
  created_at: string
}

export interface CloseReportItem {
  payment_method_code: string
  physical_amount: number
  adjustment_reason?: string
}
