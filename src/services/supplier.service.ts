import { api } from '../api/api'
import type { Paginated } from '../models/pagination'
import type { Supplier, SupplierListParams, SupplierRequest } from '../models/supplier'

export const supplierService = {
  async all(): Promise<Supplier[]> {
    const { data } = await api.get<{ data: Supplier[] }>('/supplier', { params: { withoutPagination: 1, sort_by: 'name', order: 'ASC' } })
    return data.data
  },

  async list({ search, trashed, ...params }: SupplierListParams): Promise<Paginated<Supplier>> {
    const { data } = await api.get<Paginated<Supplier>>('/supplier', {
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

  async get(id: number): Promise<Supplier> {
    const { data } = await api.get<{ data: Supplier }>(`/supplier/${id}`)
    return data.data
  },

  async create(body: SupplierRequest): Promise<Supplier> {
    const { data } = await api.post<{ data: Supplier }>('/supplier', body)
    return data.data
  },

  async update(id: number, body: SupplierRequest): Promise<Supplier> {
    const { data } = await api.put<{ data: Supplier }>(`/supplier/${id}`, body)
    return data.data
  },

  async deactivate(id: number): Promise<Supplier> {
    const { data } = await api.delete<{ data: Supplier }>(`/supplier/${id}`)
    return data.data
  },

  async restore(id: number): Promise<Supplier> {
    const { data } = await api.put<{ data: Supplier }>(`/supplier/${id}/restore`)
    return data.data
  },
}
