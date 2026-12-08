export interface Category {
  id: number
  name: string
  deleted_at?: string | null
}

export interface CategoryRequest {
  name: string
}

export type CategoryTrashedFilter = '' | 'with' | 'only'

export interface CategoryListParams {
  page: number
  per_page: number
  search?: string
  trashed?: CategoryTrashedFilter
}
