export interface Supplier {
  id: number
  name: string
  phone: string | null
  deleted_at?: string | null
}

export interface SupplierRequest {
  name?: string
  phone?: string | null
}

export type SupplierTrashedFilter = '' | 'with' | 'only'

export interface SupplierListParams {
  page: number
  per_page: number
  search?: string
  trashed?: SupplierTrashedFilter
}
