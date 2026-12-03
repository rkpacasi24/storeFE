import { api } from '../api/api'
import type { Category } from '../models/category'

export const categoryService = {
  /** Every category, sorted by name: for selects and filters. */
  async all(): Promise<Category[]> {
    const { data } = await api.get<{ data: Category[] }>('/category', { params: { withoutPagination: 1 } })
    return [...data.data].sort((a, b) => a.name.localeCompare(b.name))
  },
}
