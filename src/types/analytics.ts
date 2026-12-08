export interface DailyPoint {
  date: string
  newUsers: number
  aiCalls: number
  aiTokens: number
  supportChats: number
}

export interface AnalyticsSummary {
  rangeDays: number
  totals: { users: number; freeUsers: number; proUsers: number }
  daily: DailyPoint[]
  aiByFeature: { feature: string; calls: number }[]
}
