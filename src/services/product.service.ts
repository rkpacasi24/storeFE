import { api } from '../api/api'
import type { Product } from '../models/product'

export const productService = {
  /** The whole catalog, sorted by name: the sale screen searches it locally. */
  async all(): Promise<Product[]> {
    const { data } = await api.get<{ data: Product[] }>('/product', {
      params: { withoutPagination: 1, sort_by: 'name', order: 'ASC' },
    })
    return data.data
  },
}
