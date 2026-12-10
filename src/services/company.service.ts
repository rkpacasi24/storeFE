import { api } from '../api/api'
import type { Company, CompanyListParams, CompanyRequest } from '../models/company'
import type { Paginated } from '../models/pagination'

export const companyService = {
  async all(): Promise<Company[]> {
    const { data } = await api.get<{ data: Company[] }>('/company', { params: { withoutPagination: 1, sort_by: 'name', order: 'ASC' } })
    return data.data
  },

  async list({ search, trashed, ...params }: CompanyListParams): Promise<Paginated<Company>> {
    const { data } = await api.get<Paginated<Company>>('/company', {
      params: {
        ...params,
        sort_by: 'name',
        order: 'ASC',
        ...(search && { search }),
        ...(trashed && { trashed }),
      },
    })
    return data
  },

  async get(id: number): Promise<Company> {
    const { data } = await api.get<{ data: Company }>(`/company/${id}`)
    return data.data
  },

  async create(body: CompanyRequest): Promise<Company> {
    const { data } = await api.post<{ data: Company }>('/company', body)
    return data.data
  },

  async update(id: number, body: CompanyRequest): Promise<Company> {
    const { data } = await api.put<{ data: Company }>(`/company/${id}`, body)
    return data.data
  },

  async deactivate(id: number): Promise<Company> {
    const { data } = await api.delete<{ data: Company }>(`/company/${id}`)
    return data.data
  },

  async restore(id: number): Promise<Company> {
    const { data } = await api.put<{ data: Company }>(`/company/${id}/restore`)
    return data.data
  },
}
