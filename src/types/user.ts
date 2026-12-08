export type UserPlan = 'free' | 'pro'

export interface AdminUser {
  id: string
  name: string | null
  email: string
  role: 'user' | 'admin'
  plan: UserPlan
  createdAt: string
  lastLoginAt: string | null
}

/** One row of the Users list: a registered account, or a guest session. Guests have no email, name or plan. */
export interface AccountRow {
  kind: 'registered' | 'guest'
  id: string
  email: string | null
  name: string | null
  role: 'user' | 'admin' | null
  plan: UserPlan | null
  createdAt: string
  lastActiveAt: string | null
}

export type AccountType = 'all' | 'registered' | 'guest'

export interface PagedResult<T> {
  items: T[]
  total: number
}

export interface AdminUserDetail extends AdminUser {
  aiCallCount: number
  aiTokenTotal: number
  lastAiCallAt: string | null
}

export interface PlanChange {
  id: string
  oldPlan: UserPlan
  newPlan: UserPlan
  note: string | null
  changedBy: string | null
  createdAt: string
}
