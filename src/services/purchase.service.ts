import { api } from '../api/api'
import type { Paginated } from '../models/pagination'
import type { CreatePurchaseRequest, Purchase, PurchaseListParams } from '../models/purchase'

export const purchaseService = {
  async list({ supplier_id, from, to, ...params }: PurchaseListParams): Promise<Paginated<Purchase>> {
    const { data } = await api.get<Paginated<Purchase>>('/purchase', {
      params: { ...params, ...(supplier_id && { supplier_id }), ...(from && { from }), ...(to && { to }) },
    })
    return data
  },

  async get(id: number): Promise<Purchase> {
    const { data } = await api.get<{ data: Purchase }>(`/purchase/${id}`)
    return data.data
  },

  async create(body: CreatePurchaseRequest): Promise<Purchase> {
    const { data } = await api.post<{ data: Purchase }>('/purchase', body)
    return data.data
  },

  async void(id: number, reason_voided: string): Promise<Purchase> {
    const { data } = await api.put<{ data: Purchase }>(`/purchase/${id}/void`, { reason_voided })
    return data.data
  },
}
