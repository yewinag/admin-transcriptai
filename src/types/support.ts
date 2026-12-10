export interface SupportConversationSummary {
  id: string
  customer: string
  status: 'open' | 'ended'
  /** The customer's thumbs vote, or null when they have not voted. */
  satisfaction: 'satisfied' | 'dissatisfied' | null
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
