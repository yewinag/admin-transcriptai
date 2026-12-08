export interface SupportConversationSummary {
  id: string
  customer: string
  status: 'open' | 'ended'
  messageCount: number
  firstMessage: string | null
  createdAt: string
  lastMessageAt: string
}

export interface SupportMessage {
  id: string
  role: 'customer' | 'agent'
  content: string
  sources: unknown[] | null
  createdAt: string
}

export interface SupportConversationDetail extends SupportConversationSummary {
  messages: SupportMessage[]
}
