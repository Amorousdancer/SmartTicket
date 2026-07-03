import { run, get, query } from '../db/sqlite.js'
import { recognizeIntent } from './intentService.js'
import { searchFAQ } from './faqService.js'
import { callAgent } from '../agent/routes.js'

export const handleChat = async (conversationId, userMessage) => {
  try {
    // 1. 获取或创建对话
    let conversation = await get(
      'SELECT * FROM conversations WHERE id = ?',
      [conversationId]
    )

    if (!conversation) {
      // 创建新对话
      const userId = `user_${Date.now()}`
      const newConversation = {
        id: conversationId,
        user_id: userId,
        messages: JSON.stringify([]),
        intent: 'unknown',
        status: 'active'
      }
      
      await run(
        `INSERT INTO conversations (id, user_id, messages, intent, status)
         VALUES (?, ?, ?, ?, ?)`,
        [newConversation.id, newConversation.user_id, newConversation.messages, 
         newConversation.intent, newConversation.status]
      )
      
      conversation = newConversation
    }

    // 2. 解析现有消息
    let messages = []
    try {
      messages = JSON.parse(conversation.messages || '[]')
    } catch (e) {
      messages = []
    }

    // 3. 添加用户消息
    const userMsg = {
      id: `msg_${Date.now()}`,
      role: 'user',
      content: userMessage,
      timestamp: Date.now()
    }
    messages.push(userMsg)

    // 4. 识别意图（规则识别，用于标签展示和统计）
    const intentResult = recognizeIntent(userMessage)
    
    // 5. 搜索相关 FAQ（用于前端展示）
    const faqResults = await searchFAQ(userMessage)
    
    // 6. 生成 Agent 回复
    //    优先调用 CloudBase Agent SDK（真实 AI 回复）
    //    失败时回退到规则 + FAQ 模式
    let agentResponse = ''
    let shouldTransfer = false

    // 构造 Agent 调用所需的 messages 格式（role + content）
    const agentMessages = messages.map(m => ({
      role: m.role,
      content: m.content
    }))

    const agentResult = await callAgent(agentMessages, conversationId)

    if (agentResult && agentResult.content) {
      // 使用 Agent 的真实回复
      agentResponse = agentResult.content
      shouldTransfer = agentResult.transferred
    } else if (faqResults.length > 0) {
      // 回退：使用 FAQ 答案回复
      agentResponse = faqResults[0].answer
    } else if (intentResult.intent === 'unknown') {
      // 回退：无法识别意图，建议转人工
      agentResponse = '抱歉，我暂时无法理解您的问题。我可以帮您转接人工客服，请问是否需要？'
      shouldTransfer = true
    } else {
      // 回退：通用回复
      const intentLabels = {
        refund: '退款问题',
        order_query: '订单查询',
        tech_support: '技术支持'
      }
      agentResponse = `我已了解您的问题属于${intentLabels[intentResult.intent]}。让我为您查询相关信息...（Agent 服务暂不可用，当前为回退回复）`
    }

    // 7. 添加 Agent 回复
    const assistantMsg = {
      id: `msg_${Date.now() + 1}`,
      role: 'assistant',
      content: agentResponse,
      timestamp: Date.now()
    }
    messages.push(assistantMsg)

    // 8. 更新对话状态
    let status = conversation.status
    if (shouldTransfer && status === 'active') {
      status = 'transferred'
    }

    // 9. 保存对话
    await run(
      `UPDATE conversations 
       SET messages = ?, intent = ?, status = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [JSON.stringify(messages), intentResult.intent, status, conversationId]
    )

    // 10. 返回更新后的对话
    const updatedConversation = await get(
      'SELECT * FROM conversations WHERE id = ?',
      [conversationId]
    )

    return {
      id: updatedConversation.id,
      userId: updatedConversation.user_id,
      messages: JSON.parse(updatedConversation.messages),
      intent: updatedConversation.intent,
      status: updatedConversation.status,
      agentId: updatedConversation.agent_id,
      satisfaction: updatedConversation.satisfaction,
      feedback: updatedConversation.feedback,
      createdAt: new Date(updatedConversation.created_at).getTime(),
      updatedAt: new Date(updatedConversation.updated_at).getTime()
    }
  } catch (error) {
    console.error('处理对话失败:', error)
    throw error
  }
}

export const getConversation = async (conversationId) => {
  try {
    const conversation = await get(
      'SELECT * FROM conversations WHERE id = ?',
      [conversationId]
    )

    if (!conversation) {
      return null
    }

    return {
      id: conversation.id,
      userId: conversation.user_id,
      messages: JSON.parse(conversation.messages || '[]'),
      intent: conversation.intent,
      status: conversation.status,
      agentId: conversation.agent_id,
      satisfaction: conversation.satisfaction,
      feedback: conversation.feedback,
      createdAt: new Date(conversation.created_at).getTime(),
      updatedAt: new Date(conversation.updated_at).getTime()
    }
  } catch (error) {
    console.error('获取对话失败:', error)
    throw error
  }
}

export const getConversations = async (page = 1, pageSize = 20) => {
  try {
    const offset = (page - 1) * pageSize
    
    const list = await query(
      `SELECT * FROM conversations 
       ORDER BY created_at DESC 
       LIMIT ? OFFSET ?`,
      [pageSize, offset]
    )

    const countResult = await get('SELECT COUNT(*) as total FROM conversations')
    const total = countResult.total

    return {
      list: list.map(conv => ({
        id: conv.id,
        userId: conv.user_id,
        messages: JSON.parse(conv.messages || '[]'),
        intent: conv.intent,
        status: conv.status,
        agentId: conv.agent_id,
        satisfaction: conv.satisfaction,
        feedback: conv.feedback,
        createdAt: new Date(conv.created_at).getTime(),
        updatedAt: new Date(conv.updated_at).getTime()
      })),
      total
    }
  } catch (error) {
    console.error('获取对话列表失败:', error)
    throw error
  }
}
