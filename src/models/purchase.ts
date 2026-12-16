export type PurchaseStatus = 'VALID' | 'VOIDED'

interface PersonRef {
  id: number
  name: string
}

export interface PurchaseItem {
  id: number
  product: { id: number; name: string | null }
  quantity: number
  total: number
  unit_cost: number
  expiry_date: string | null
}

export interface Purchase {
  id: number
  /** YYYY-MM-DD */
  purchase_date: string
  supplier: { id: number; name: string; phone: string | null } | null
  note: string | null
  total_amount: number
  status: PurchaseStatus
  items_count: number
  /** Only in the detail. */
  items?: PurchaseItem[]
  registered_by: PersonRef | null
  created_at: string
  reason_voided: string | null
  voided_at: string | null
  voided_by: PersonRef | null
}

export interface CreatePurchaseRequest {
  supplier_id: number
  purchase_date: string
  note: string | null
  items: { product_id: number; quantity: number; total: number; expiry_date: string | null }[]
}

export interface PurchaseListParams {
  page: number
  per_page: number
  supplier_id?: string
  from?: string
  to?: string
}
