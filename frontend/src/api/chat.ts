import axios from 'axios'
import type { ApiResponse, Conversation, FAQItem, SatisfactionRating, StatsData } from '@/types/chat'

const api = axios.create({
  baseURL: '/api',
  timeout: 10000
})

// 发送消息，获取 Agent 回复
export const sendMessage = (conversationId: string, message: string) => {
  return api.post<ApiResponse<Conversation>>('/chat', {
    conversationId,
    message
  })
}

// 搜索 FAQ
export const searchFAQ = (query: string) => {
  return api.get<ApiResponse<FAQItem[]>>('/faq/search', {
    params: { q: query }
  })
}

// 请求转接人工客服
export const requestTransfer = (conversationId: string) => {
  return api.post<ApiResponse<{ agentId: string }>>('/transfer', {
    conversationId
  })
}

// 提交满意度评分
export const submitSatisfaction = (data: SatisfactionRating) => {
  return api.post<ApiResponse<void>>('/satisfaction', data)
}

// 获取对话列表（管理后台）
export const getConversations = (page: number = 1, pageSize: number = 20) => {
  return api.get<ApiResponse<{ list: Conversation[]; total: number }>>('/admin/conversations', {
    params: { page, pageSize }
  })
}

// 获取对话详情
export const getConversationDetail = (conversationId: string) => {
  return api.get<ApiResponse<Conversation>>(`/admin/conversations/${conversationId}`)
}

// 获取满意度统计
export const getSatisfactionStats = () => {
  return api.get<ApiResponse<StatsData>>('/admin/stats/satisfaction')
}

// 获取意图分布统计
export const getIntentStats = () => {
  return api.get<ApiResponse<StatsData>>('/admin/stats/intents')
}
