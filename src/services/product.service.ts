import { api } from '../api/api'
import type { Paginated } from '../models/pagination'
import type { CreateProductRequest, Product, ProductListParams, UpdateProductRequest } from '../models/product'

export const productService = {
  /** The whole catalog, sorted by name: the sale screen searches it locally. */
  async all(): Promise<Product[]> {
    const { data } = await api.get<{ data: Product[] }>('/product', {
      params: { withoutPagination: 1, sort_by: 'name', order: 'ASC' },
    })
    return data.data
  },

  async list({ search, category_id, company_id, low_stock, trashed, ...params }: ProductListParams): Promise<Paginated<Product>> {
    const { data } = await api.get<Paginated<Product>>('/product', {
      params: {
        ...params,
        sort_by: 'name',
        order: 'ASC',
        ...(search && { search }),
        ...(category_id && { category_id }),
        ...(company_id && { company_id }),
        ...(low_stock && { low_stock: 1 }),
        ...(trashed && { trashed }),
      },
    })
    return data
  },

  async get(id: number): Promise<Product> {
    const { data } = await api.get<{ data: Product }>(`/product/${id}`)
    return data.data
  },

  async create(body: CreateProductRequest): Promise<Product> {
    const { data } = await api.post<{ data: Product }>('/product', body)
    return data.data
  },

  async update(id: number, body: UpdateProductRequest): Promise<Product> {
    const { data } = await api.put<{ data: Product }>(`/product/${id}`, body)
    return data.data
  },

  /** Soft delete: the sale screen stops offering it; past sales keep it. */
  async deactivate(id: number): Promise<Product> {
    const { data } = await api.delete<{ data: Product }>(`/product/${id}`)
    return data.data
  },

  async restore(id: number): Promise<Product> {
    const { data } = await api.put<{ data: Product }>(`/product/${id}/restore`)
    return data.data
  },
}
