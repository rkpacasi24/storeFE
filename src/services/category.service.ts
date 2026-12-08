import { api } from '../api/api'
import type { Category, CategoryListParams, CategoryRequest } from '../models/category'
import type { Paginated } from '../models/pagination'

export const categoryService = {
  async all(): Promise<Category[]> {
    const { data } = await api.get<{ data: Category[] }>('/category', { params: { withoutPagination: 1, sort_by: 'name', order: 'ASC' } })
    return [...data.data].sort((a, b) => a.name.localeCompare(b.name))
  },

  async list({ search, trashed, ...params }: CategoryListParams): Promise<Paginated<Category>> {
    const { data } = await api.get<Paginated<Category>>('/category', {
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

  async get(id: number): Promise<Category> {
    const { data } = await api.get<{ data: Category }>(`/category/${id}`)
    return data.data
  },

  async create(body: CategoryRequest): Promise<Category> {
    const { data } = await api.post<{ data: Category }>('/category', body)
    return data.data
  },

  async update(id: number, body: CategoryRequest): Promise<Category> {
    const { data } = await api.put<{ data: Category }>(`/category/${id}`, body)
    return data.data
  },

  async deactivate(id: number): Promise<Category> {
    const { data } = await api.delete<{ data: Category }>(`/category/${id}`)
    return data.data
  },

  async restore(id: number): Promise<Category> {
    const { data } = await api.put<{ data: Category }>(`/category/${id}/restore`)
    return data.data
  },
}
