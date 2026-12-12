import type { Category } from './category'
import type { Company } from './company'

export interface Product {
  id: number
  name: string
  /** Cost: optional, a sale never reads it. */
  base_price: number | null
  price: number | null
  stock: number
  /** null: the product never warns that it is running low. */
  min_stock: number | null
  category_id: number | null
  category?: Category | null
  company_id: number | null
  company?: Company | null
  /** Soft delete: null while the product is active. */
  deleted_at?: string | null
}

/** Body of POST /product. */
export interface CreateProductRequest {
  name: string
  base_price: number | null
  price: number
  stock: number
  min_stock: number | null
  category_id: number | null
  company_id: number | null
}

/** Body of PUT /product/:id: only the fields that changed. */
export type UpdateProductRequest = Partial<CreateProductRequest>

/** Soft deleted products: left out by default, `with` adds them, `only` lists just them. */
export type ProductTrashedFilter = '' | 'with' | 'only'

export interface ProductListParams {
  page: number
  per_page: number
  search?: string
  category_id?: string
  company_id?: string
  low_stock?: boolean
  trashed?: ProductTrashedFilter
}
