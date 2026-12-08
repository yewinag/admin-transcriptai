export interface AiUsageRecord {
  id: string
  userId: string | null
  userEmail: string | null
  videoId: string | null
  feature: string
  outputLanguage: string
  provider: string
  model: string
  status: 'started' | 'succeeded' | 'failed'
  errorCode: string | null
  inputTokens: number | null
  outputTokens: number | null
  durationMs: number | null
  createdAt: string
}
