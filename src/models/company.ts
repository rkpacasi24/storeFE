export interface Company {
  id: number
  name: string
  deleted_at?: string | null
}

export interface CompanyRequest {
  name: string
}

export type CompanyTrashedFilter = '' | 'with' | 'only'

export interface CompanyListParams {
  page: number
  per_page: number
  search?: string
  trashed?: CompanyTrashedFilter
}
