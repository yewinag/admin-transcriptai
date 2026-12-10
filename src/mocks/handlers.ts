import { http, HttpResponse } from 'msw'
import type { AccountRow, AdminUser, PlanChange, UserPlan } from '../types/user'
import type { AiUsageRecord } from '../types/aiUsage'
import type { AuthUser } from '../types/auth'
import type { SupportConversationDetail, SupportConversationSummary } from '../types/support'
import type { AnalyticsSummary } from '../types/analytics'
import type { RecentPost } from '../types/post'
import type { Review } from '../types/review'

// In-memory mock data and auth for local development. Shapes match nodejs-service.
// Remove once the mock is no longer needed.
const users: AdminUser[] = [
  { id: '1', name: 'Aye Aye', email: 'ayeaye@example.com', role: 'user', plan: 'free', createdAt: '2026-11-02T00:00:00Z', lastLoginAt: null },
  { id: '2', name: 'Kyaw Kyaw', email: 'kyawkyaw@example.com', role: 'user', plan: 'pro', createdAt: '2026-11-15T00:00:00Z', lastLoginAt: null },
  { id: '3', name: 'Mya Mya', email: 'myamya@example.com', role: 'user', plan: 'free', createdAt: '2026-12-01T00:00:00Z', lastLoginAt: null },
]

const aiUsage: AiUsageRecord[] = [
  { id: '1', userId: '1', userEmail: 'ayeaye@example.com', videoId: 'v1', feature: 'summary', outputLanguage: 'en', provider: 'openai', model: 'gpt-4o-mini', status: 'succeeded', errorCode: null, inputTokens: 2800, outputTokens: 320, durationMs: 1800, createdAt: '2026-12-07T10:14:00Z' },
  { id: '2', userId: '2', userEmail: 'kyawkyaw@example.com', videoId: 'v2', feature: 'key_insights', outputLanguage: 'en', provider: 'openai', model: 'gpt-4o-mini', status: 'succeeded', errorCode: null, inputTokens: 5100, outputTokens: 380, durationMs: 2400, createdAt: '2026-12-07T11:02:00Z' },
  { id: '3', userId: '2', userEmail: 'kyawkyaw@example.com', videoId: 'v2', feature: 'translation', outputLanguage: 'my', provider: 'openai', model: 'gpt-4o-mini', status: 'failed', errorCode: 'provider_error', inputTokens: null, outputTokens: null, durationMs: 900, createdAt: '2026-12-08T09:30:00Z' },
]

const supportConversations: SupportConversationSummary[] = [
  { id: '1', customer: 'ayeaye@example.com', status: 'ended', satisfaction: 'satisfied', messageCount: 6, firstMessage: 'How do I download a transcript?', createdAt: '2026-12-07T10:00:00Z', lastMessageAt: '2026-12-07T10:20:00Z' },
  { id: '2', customer: 'Guest #14', status: 'open', satisfaction: null, messageCount: 2, firstMessage: 'Why does my video have no captions?', createdAt: '2026-12-08T08:45:00Z', lastMessageAt: '2026-12-08T08:47:00Z' },
]

const recentPosts: RecentPost[] = [
  { videoId: 'dQw4w9WgXcQ', title: 'How to Study Faster: A 10-Minute Method', channelName: 'Learning Lab', thumbnailUrl: null, viewer: { kind: 'registered', email: 'ayeaye@example.com' }, lastViewedAt: '2026-12-09T14:20:00Z' },
  { videoId: '9bZkp7q19f0', title: 'Intro to Personal Finance', channelName: 'Money Basics', thumbnailUrl: null, viewer: { kind: 'guest', guestId: '14' }, lastViewedAt: '2026-12-09T11:05:00Z' },
  { videoId: 'jNQXAC9IVRw', title: 'Startup Pitch Breakdown', channelName: 'Founder Talks', thumbnailUrl: null, viewer: { kind: 'registered', email: 'kyawkyaw@example.com' }, lastViewedAt: '2026-12-08T16:45:00Z' },
]

const reviews: Review[] = [
  { id: '1', viewer: { kind: 'registered', email: 'ayeaye@example.com' }, page: 'result', youtubeVideoId: 'dQw4w9WgXcQ', rating: 5, title: 'Saved me an hour', description: 'The summary was accurate and the notes were easy to scan.', createdAt: '2026-12-09T15:00:00Z' },
  { id: '2', viewer: { kind: 'guest', guestId: '14' }, page: 'contact', youtubeVideoId: null, rating: 2, title: 'No captions on my video', description: 'Some videos show no transcript. An error message would help.', createdAt: '2026-12-08T09:10:00Z' },
  { id: '3', viewer: { kind: 'registered', email: 'kyawkyaw@example.com' }, page: 'result', youtubeVideoId: 'jNQXAC9IVRw', rating: 4, title: 'Good Burmese translation', description: 'Translation read naturally. Would like a copy button for the translated text.', createdAt: '2026-12-08T17:30:00Z' },
]

const planChanges: (PlanChange & { userId: string })[] = [
  { id: '1', userId: '2', oldPlan: 'free', newPlan: 'pro', note: 'Trial for partner school', changedBy: 'admin@example.com', createdAt: '2026-11-20T08:00:00Z' },
]

const guestSessions = [
  { id: '14', createdAt: '2026-12-08T08:45:00Z', lastSeenAt: '2026-12-08T09:10:00Z' },
  { id: '15', createdAt: '2026-12-06T12:00:00Z', lastSeenAt: '2026-12-06T12:30:00Z' },
]

// Mock accounts: admin@example.com / admin123 is a super admin; user@example.com / user123 is not.
const mockAccounts: (AuthUser & { password: string })[] = [
  { id: 'a1', email: 'admin@example.com', name: 'Admin', role: 'admin', password: 'admin123' },
  { id: 'u1', email: 'user@example.com', name: 'Regular user', role: 'user', password: 'user123' },
]
const ACCESS_TOKEN = 'mock-access-token'
const REFRESH_TOKEN = 'mock-refresh-token'
let currentAccount: AuthUser | null = null

const base = import.meta.env.VITE_API_BASE_URL ?? '/api'

const toAuthUser = ({ password: _password, ...user }: (typeof mockAccounts)[number]): AuthUser => user

const unauthorized = () => HttpResponse.json({ message: 'Unauthorized' }, { status: 401 })

const hasAccessToken = (request: Request) => request.headers.get('Authorization') === `Bearer ${ACCESS_TOKEN}`

const paged = <T,>(items: T[]) => HttpResponse.json({ items, total: items.length })

export const handlers = [
  http.post(`${base}/auth/login`, async ({ request }) => {
    const { email, password } = (await request.json()) as { email: string; password: string }
    const account = mockAccounts.find((a) => a.email === email && a.password === password)
    if (!account) return HttpResponse.json({ message: 'Invalid email or password' }, { status: 401 })
    currentAccount = toAuthUser(account)
    return HttpResponse.json({ user: currentAccount, token: ACCESS_TOKEN, refreshToken: REFRESH_TOKEN })
  }),

  http.post(`${base}/auth/refresh`, async ({ request }) => {
    const { refreshToken } = (await request.json()) as { refreshToken: string }
    if (refreshToken !== REFRESH_TOKEN) return unauthorized()
    return HttpResponse.json({ token: ACCESS_TOKEN })
  }),

  http.get(`${base}/auth/me`, ({ request }) => {
    if (!hasAccessToken(request) || !currentAccount) return unauthorized()
    return HttpResponse.json(currentAccount)
  }),

  http.post(`${base}/auth/logout`, () => {
    currentAccount = null
    return new HttpResponse(null, { status: 204 })
  }),

  http.get(`${base}/admin/users`, ({ request }) => {
    if (!hasAccessToken(request)) return unauthorized()
    const url = new URL(request.url)
    const type = url.searchParams.get('type') ?? 'all'
    const search = (url.searchParams.get('search') ?? '').toLowerCase()
    const registered: AccountRow[] = users.map((u) => ({
      kind: 'registered', id: u.id, email: u.email, name: u.name, role: u.role, plan: u.plan,
      createdAt: u.createdAt, lastActiveAt: u.lastLoginAt,
    }))
    const guests: AccountRow[] = guestSessions.map((g) => ({
      kind: 'guest', id: g.id, email: null, name: null, role: null, plan: null,
      createdAt: g.createdAt, lastActiveAt: g.lastSeenAt,
    }))
    let rows = type === 'registered' ? registered : type === 'guest' ? guests : [...registered, ...guests]
    if (search) {
      // Like the backend: a text search leaves guests out.
      rows = registered.filter((r) => `${r.email} ${r.name}`.toLowerCase().includes(search))
    }
    return paged(rows.sort((a, b) => b.createdAt.localeCompare(a.createdAt)))
  }),

  http.patch(`${base}/admin/users/:userId/plan`, async ({ params, request }) => {
    if (!hasAccessToken(request)) return unauthorized()
    const body = (await request.json()) as { plan: UserPlan; note?: string }
    const user = users.find((u) => u.id === params.userId)
    if (!user) return HttpResponse.json({ message: 'User not found.' }, { status: 404 })
    if (user.plan === body.plan) {
      return HttpResponse.json({ message: `The user is already on ${body.plan}.` }, { status: 400 })
    }
    planChanges.push({
      id: String(planChanges.length + 1),
      userId: user.id,
      oldPlan: user.plan,
      newPlan: body.plan,
      note: body.note ?? null,
      changedBy: currentAccount?.email ?? null,
      createdAt: new Date().toISOString(),
    })
    user.plan = body.plan
    return HttpResponse.json(user)
  }),

  http.get(`${base}/admin/reviews`, ({ request }) => {
    if (!hasAccessToken(request)) return unauthorized()
    return paged(reviews)
  }),

  http.get(`${base}/admin/posts`, ({ request }) => {
    if (!hasAccessToken(request)) return unauthorized()
    return paged(recentPosts)
  }),

  http.get(`${base}/admin/support-conversations`, ({ request }) => {
    if (!hasAccessToken(request)) return unauthorized()
    return paged(supportConversations)
  }),

  http.get(`${base}/admin/support-conversations/:id`, ({ params, request }) => {
    if (!hasAccessToken(request)) return unauthorized()
    const summary = supportConversations.find((c) => c.id === params.id)
    if (!summary) return HttpResponse.json({ message: 'Conversation not found.' }, { status: 404 })
    const detail: SupportConversationDetail = {
      ...summary,
      messages: [
        { id: '1', role: 'customer', content: summary.firstMessage ?? '', sources: null, createdAt: summary.createdAt },
        { id: '2', role: 'agent', content: 'Open the result page and use the Download option below the transcript.', sources: [{ title: 'Help: transcripts' }], createdAt: summary.lastMessageAt },
      ],
    }
    return HttpResponse.json(detail)
  }),

  http.get(`${base}/admin/users/:userId`, ({ params, request }) => {
    if (!hasAccessToken(request)) return unauthorized()
    const user = users.find((u) => u.id === params.userId)
    if (!user) return HttpResponse.json({ message: 'User not found.' }, { status: 404 })
    const calls = aiUsage.filter((c) => c.userId === user.id)
    return HttpResponse.json({
      ...user,
      aiCallCount: calls.length,
      aiTokenTotal: calls.reduce((sum, c) => sum + (c.inputTokens ?? 0) + (c.outputTokens ?? 0), 0),
      lastAiCallAt: calls.at(-1)?.createdAt ?? null,
    })
  }),

  http.get(`${base}/admin/users/:userId/plan-history`, ({ params, request }) => {
    if (!hasAccessToken(request)) return unauthorized()
    const history: PlanChange[] = planChanges.filter((c) => c.userId === params.userId).map(({ userId: _u, ...c }) => c)
    return HttpResponse.json(history)
  }),

  http.get(`${base}/admin/ai-usage/:id`, ({ params, request }) => {
    if (!hasAccessToken(request)) return unauthorized()
    const call = aiUsage.find((c) => c.id === params.id)
    if (!call) return HttpResponse.json({ message: 'AI call not found.' }, { status: 404 })
    return HttpResponse.json(call)
  }),

  http.get(`${base}/admin/analytics`, ({ request }) => {
    if (!hasAccessToken(request)) return unauthorized()
    const days = Number(new URL(request.url).searchParams.get('days') ?? 30)
    const today = new Date()
    const daily = Array.from({ length: days }, (_, i) => {
      const date = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - (days - 1 - i)))
      const seed = (i * 7) % 5
      return {
        date: date.toISOString().slice(0, 10),
        newUsers: seed % 3,
        aiCalls: seed + 2,
        aiTokens: (seed + 2) * 1200,
        supportChats: seed % 2,
      }
    })
    const summary: AnalyticsSummary = {
      rangeDays: days,
      totals: { users: users.length, freeUsers: users.filter((u) => u.plan === 'free').length, proUsers: users.filter((u) => u.plan === 'pro').length },
      daily,
      aiByFeature: [
        { feature: 'summary', calls: 14 },
        { feature: 'key_insights', calls: 9 },
        { feature: 'translation', calls: 4 },
      ],
    }
    return HttpResponse.json(summary)
  }),

  http.get(`${base}/admin/ai-usage`, ({ request }) => {
    if (!hasAccessToken(request)) return unauthorized()
    return paged(aiUsage)
  }),
]
