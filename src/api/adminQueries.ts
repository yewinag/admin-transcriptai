import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { adminApi } from './adminApi'
import type { AccountType, UserPlan } from '../types/user'

export const adminQueryKeys = {
  users: ['admin', 'users'] as const,
  aiUsage: ['admin', 'ai-usage'] as const,
  supportConversations: ['admin', 'support-conversations'] as const,
  posts: ['admin', 'posts'] as const,
  reviews: ['admin', 'reviews'] as const,
}

export function useUsers(type: AccountType, search: string) {
  return useQuery({
    queryKey: [...adminQueryKeys.users, 'list', type, search],
    queryFn: async () => (await adminApi.listUsers(type, search)).items,
  })
}

export function useUpdateUserPlan() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ userId, plan, note }: { userId: string; plan: UserPlan; note?: string }) =>
      adminApi.updateUserPlan(userId, plan, note),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: adminQueryKeys.users }),
  })
}

export function useAiUsage() {
  return useQuery({
    queryKey: adminQueryKeys.aiUsage,
    queryFn: async () => (await adminApi.listAiUsage()).items,
  })
}

export function useReviews() {
  return useQuery({
    queryKey: adminQueryKeys.reviews,
    queryFn: async () => (await adminApi.listReviews()).items,
  })
}

export function useRecentPosts() {
  return useQuery({
    queryKey: adminQueryKeys.posts,
    queryFn: async () => (await adminApi.listRecentPosts()).items,
  })
}

export function useSupportConversations() {
  return useQuery({
    queryKey: adminQueryKeys.supportConversations,
    queryFn: async () => (await adminApi.listSupportConversations()).items,
  })
}

export function useSupportConversation(id: string | null) {
  return useQuery({
    queryKey: [...adminQueryKeys.supportConversations, id],
    queryFn: () => adminApi.getSupportConversation(id as string),
    enabled: id !== null,
  })
}

export function useUserDetail(userId: string | null) {
  return useQuery({
    queryKey: [...adminQueryKeys.users, 'detail', userId],
    queryFn: () => adminApi.getUser(userId as string),
    enabled: userId !== null,
  })
}

export function usePlanHistory(userId: string | null) {
  return useQuery({
    queryKey: [...adminQueryKeys.users, 'history', userId],
    queryFn: () => adminApi.getPlanHistory(userId as string),
    enabled: userId !== null,
  })
}

export function useAiUsageDetail(id: string | null) {
  return useQuery({
    queryKey: [...adminQueryKeys.aiUsage, id],
    queryFn: () => adminApi.getAiUsage(id as string),
    enabled: id !== null,
  })
}

export function useAnalytics(days: number) {
  return useQuery({
    queryKey: ['admin', 'analytics', days],
    queryFn: () => adminApi.getAnalytics(days),
  })
}
