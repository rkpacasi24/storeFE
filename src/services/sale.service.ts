import { api } from '../api/api'
import type { Sale, StoreSaleRequest } from '../models/sale'
import type { Paginated } from '../models/pagination'

export const saleService = {
  async store(body: StoreSaleRequest): Promise<Sale> {
    const { data } = await api.post<{ data: Sale }>('/sale', body)
    return data.data
  },

  async void(id: number, reason: string): Promise<Sale> {
    const { data } = await api.put<{ data: Sale }>(`/sale/${id}/void`, { reason_voided: reason })
    return data.data
  },

  /** Sales voided after their shift closed and not given back yet. */
  async pendingRefunds(): Promise<Paginated<Sale>> {
    const { data } = await api.get<Paginated<Sale>>('/sale/voided', {
      params: { refund_pending: true, per_page: 50 },
    })
    return data
  },
}
