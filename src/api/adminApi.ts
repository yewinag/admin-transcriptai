import { apiFetch } from '../lib/apiClient'
import { store } from '../store/store'
import type { AccountRow, AccountType, AdminUser, AdminUserDetail, PagedResult, PlanChange, UserPlan } from '../types/user'
import type { AiUsageRecord } from '../types/aiUsage'
import type { SupportConversationDetail, SupportConversationSummary } from '../types/support'
import type { AnalyticsSummary } from '../types/analytics'
import type { RecentPost } from '../types/post'
import type { Review } from '../types/review'

const accessToken = () => store.getState().auth.accessToken ?? undefined

export const adminApi = {
  listUsers: (type: AccountType, search: string, limit = 100) => {
    const params = new URLSearchParams({ type, limit: String(limit) })
    if (search) params.set('search', search)
    return apiFetch<PagedResult<AccountRow>>(`/admin/users?${params.toString()}`, { token: accessToken() })
  },

  getAnalytics: (days: number) =>
    apiFetch<AnalyticsSummary>(`/admin/analytics?days=${days}`, { token: accessToken() }),

  getUser: (userId: string) =>
    apiFetch<AdminUserDetail>(`/admin/users/${userId}`, { token: accessToken() }),

  getPlanHistory: (userId: string) =>
    apiFetch<PlanChange[]>(`/admin/users/${userId}/plan-history`, { token: accessToken() }),

  updateUserPlan: (userId: string, plan: UserPlan, note?: string) =>
    apiFetch<AdminUser>(`/admin/users/${userId}/plan`, {
      method: 'PATCH',
      body: JSON.stringify({ plan, note: note || undefined }),
      token: accessToken(),
    }),

  listReviews: (limit = 100) =>
    apiFetch<PagedResult<Review>>(`/admin/reviews?limit=${limit}`, { token: accessToken() }),

  listRecentPosts: (limit = 100) =>
    apiFetch<PagedResult<RecentPost>>(`/admin/posts?limit=${limit}`, { token: accessToken() }),

  listSupportConversations: (limit = 100) =>
    apiFetch<PagedResult<SupportConversationSummary>>(`/admin/support-conversations?limit=${limit}`, {
      token: accessToken(),
    }),

  getSupportConversation: (id: string) =>
    apiFetch<SupportConversationDetail>(`/admin/support-conversations/${id}`, { token: accessToken() }),

  getAiUsage: (id: string) =>
    apiFetch<AiUsageRecord>(`/admin/ai-usage/${id}`, { token: accessToken() }),

  listAiUsage: (limit = 100) =>
    apiFetch<PagedResult<AiUsageRecord>>(`/admin/ai-usage?limit=${limit}`, { token: accessToken() }),
}
