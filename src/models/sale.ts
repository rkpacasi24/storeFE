export type SaleStatus = 'VALID' | 'VOIDED'

export interface SaleItem {
  id: number
  product_id: number
  product_name: string | null
  quantity: number
  unit_price: number
  subtotal: number
}

export interface SaleVoidInfo {
  id: number | null
  reason: string | null
  voided_at: string | null
  voided_by: { id: number; name: string } | null
  /** Voided after its shift closed: the money is given back as a refund expense. */
  outside_shift: boolean
  refund_pending: boolean
  refund_expense_id: number | null
}

export interface Sale {
  id: number
  shift_id: number
  status: SaleStatus
  payment_method_code: string
  payment_method_name: string
  payment_reference: string | null
  total_amount: number
  created_at: string
  user: { id: number; name: string } | null
  items: SaleItem[]
  void?: SaleVoidInfo
}

export interface StoreSaleRequest {
  payment_method_code: string
  payment_reference?: string
  items: { product_id: number; quantity: number }[]
}
