// 消息角色
export type MessageRole = 'user' | 'assistant' | 'system'

// 消息对象
export interface Message {
  id: string
  role: MessageRole
  content: string
  timestamp: number
  isTransfer?: boolean  // 是否转人工
}

// 对话状态
export type ConversationStatus = 'active' | 'transferred' | 'closed'

// 意图类型
export type IntentType = 'refund' | 'order_query' | 'tech_support' | 'unknown'

// 对话对象
export interface Conversation {
  id: string
  userId: string
  messages: Message[]
  intent: IntentType
  status: ConversationStatus
  agentId?: string
  satisfaction?: number
  feedback?: string
  createdAt: number
  updatedAt: number
}

// FAQ 项
export interface FAQItem {
  id: string
  question: string
  answer: string
  category: IntentType
  keywords: string[]
  score?: number  // 搜索相似度评分
}

// 满意度评分
export interface SatisfactionRating {
  conversationId: string
  rating: number  // 1-5
  feedback?: string
}

// API 响应
export interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
}

// 统计信息
export interface StatsData {
  totalConversations: number
  transferredCount: number
  averageSatisfaction: number
  intentDistribution: {
    intent: IntentType
    count: number
  }[]
  satisfactionDistribution: {
    rating: number
    count: number
  }[]
}
