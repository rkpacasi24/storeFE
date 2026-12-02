export interface User {
  id: string
  role: string
  mustChangePassword?: boolean
  name?: string
  email?: string
  createdAt?: string
  /** Soft delete: null while the user is active. */
  deletedAt?: string | null
}

/** Body of POST /user. */
export interface CreateUserRequest {
  name: string
  email: string
  password: string
  role: string
}

/** Body of PUT /user/:id: only the fields that changed; a password resets it. */
export type UpdateUserRequest = Partial<CreateUserRequest>

/** Soft deleted users: left out by default, `with` adds them, `only` lists just them. */
export type UserTrashedFilter = '' | 'with' | 'only'

export interface UserListParams {
  page: number
  per_page: number
  search?: string
  role?: string
  trashed?: UserTrashedFilter
}
