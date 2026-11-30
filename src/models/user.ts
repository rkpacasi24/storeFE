export interface User {
  id: string
  role: string
  mustChangePassword?: boolean
  name?: string
  email?: string
  status?: string
}
