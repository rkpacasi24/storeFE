export interface UserRef {
  id: number
  name: string
}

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
  /** Purchases paid from the register. */
  purchases: number
  expected: number
}

export interface ShiftTotals {
  by_method: MethodTotals[]
  initial: number
  sales: number
  expenses: number
  refunds: number
  purchases: number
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

export interface SalesSummary {
  count: number
  total: number
}

/**
 * Sales and profit (ADMIN only): profit = sales - purchase price of what was sold;
 * net_profit = profit - expenses. Products sold without a purchase price count in
 * sales and in without_cost, not in profit.
 */
export interface ProfitTotals {
  sales: number
  sales_count: number
  cost: number
  profit: number
  without_cost: { items: number; sales: number }
}

export interface ProfitSummary extends ProfitTotals {
  expenses: number
  net_profit: number
}

export interface ProfitWithSellers extends ProfitSummary {
  by_seller: (ProfitTotals & { user: UserRef })[]
}

/** Valid sales of today: the whole store and the session user; profit for ADMIN. */
export interface TodaySales {
  sales: SalesSummary
  my_sales: SalesSummary
  profit?: ProfitSummary
}

export interface Shift {
  id: number
  status: ShiftStatus
  start_datetime: string
  end_datetime: string | null
  initial_balance: BalanceItem[]
  /** Cash counted at the last close when this shift opened; null without a previous close. */
  previous_balance: BalanceItem[] | null
  /** initial_balance minus previous_balance, per method. */
  opening_difference: { by_method: BalanceItem[]; total: number } | null
  total_discrepancy: number
  has_discrepancy: boolean
  closing_notes: string | null
  /** Who opened it. */
  user?: UserRef
  closed_by?: UserRef | null
  totals?: ShiftTotals
  today?: TodaySales
  /** Sales and profit of this shift, for ADMIN. */
  profit?: ProfitWithSellers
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
  /** Made by a purchase paid from the register: it goes away by voiding the purchase. */
  purchase_id: number | null
  user: UserRef | null
  created_at: string
}

export interface CloseReportItem {
  payment_method_code: string
  physical_amount: number
  adjustment_reason?: string
}
