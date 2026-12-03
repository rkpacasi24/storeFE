import { api } from '../api/api'
import type { Paginated } from '../models/pagination'
import type { CreateUserRequest, UpdateUserRequest, User, UserListParams } from '../models/user'

/** User administration (ADMIN only on the backend). */
export const userService = {
  async list({ search, role, trashed, ...params }: UserListParams): Promise<Paginated<User>> {
    const { data } = await api.get<Paginated<User>>('/user', {
      params: {
        ...params,
        sort_by: 'name',
        order: 'ASC',
        ...(search && { search }),
        ...(role && { role }),
        ...(trashed && { trashed }),
      },
    })
    return data
  },

  async get(id: string): Promise<User> {
    const { data } = await api.get<{ data: User }>(`/user/${id}`)
    return data.data
  },

  async create(body: CreateUserRequest): Promise<User> {
    const { data } = await api.post<{ data: User }>('/user', body)
    return data.data
  },

  async update(id: string, body: UpdateUserRequest): Promise<User> {
    const { data } = await api.put<{ data: User }>(`/user/${id}`, body)
    return data.data
  },

  /** Soft delete: the user can no longer log in; their sales and shifts are kept. */
  async deactivate(id: string): Promise<User> {
    const { data } = await api.delete<{ data: User }>(`/user/${id}`)
    return data.data
  },

  async restore(id: string): Promise<User> {
    const { data } = await api.put<{ data: User }>(`/user/${id}/restore`)
    return data.data
  },
}
