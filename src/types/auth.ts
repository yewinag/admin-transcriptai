// Role values are a proposal until the backend adds the field to users (see docs/subscription-plans.md section 4.3).
export type UserRole = 'user' | 'admin'

export interface AuthUser {
  id: string
  email: string
  name: string | null
  role: UserRole
}

export interface AuthSession {
  user: AuthUser
  token: string
  refreshToken: string
}
