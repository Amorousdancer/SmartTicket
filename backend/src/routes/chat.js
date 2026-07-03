import { Router } from 'express'
import { run, get } from '../db/sqlite.js'
import { handleChat, getConversation, getConversations } from '../services/chatService.js'
import { searchFAQ } from '../services/faqService.js'
import { assignAgent } from '../services/agentService.js'

const router = Router()

// 发送消息，获取 Agent 回复
router.post('/chat', async (req, res) => {
  try {
    const { conversationId, message } = req.body

    if (!conversationId || !message) {
      return res.status(400).json({
        success: false,
        message: '缺少必要参数'
      })
    }

    const conversation = await handleChat(conversationId, message)

    res.json({
      success: true,
      data: conversation
    })
  } catch (error) {
    console.error('发送消息失败:', error)
    res.status(500).json({
      success: false,
      message: '发送消息失败'
    })
  }
})

// 搜索 FAQ
router.get('/faq/search', async (req, res) => {
  try {
    const { q } = req.query

    if (!q) {
      return res.json({
        success: true,
        data: []
      })
    }

    const results = await searchFAQ(q)

    res.json({
      success: true,
      data: results
    })
  } catch (error) {
    console.error('搜索 FAQ 失败:', error)
    res.status(500).json({
      success: false,
      message: '搜索失败'
    })
  }
})

// 请求转接人工客服（负载均衡分配）
router.post('/transfer', async (req, res) => {
  try {
    const { conversationId } = req.body

    if (!conversationId) {
      return res.status(400).json({
        success: false,
        message: '缺少对话ID'
      })
    }

    // 校验对话是否存在且为 active 状态
    const conv = await get(
      'SELECT id, status FROM conversations WHERE id = ?',
      [conversationId]
    )

    if (!conv) {
      return res.status(404).json({
        success: false,
        message: '对话不存在'
      })
    }

    if (conv.status !== 'active') {
      return res.status(400).json({
        success: false,
        message: `当前对话状态为 ${conv.status}，无法转人工`
      })
    }

    // 使用 agentService 分配在线客服（简单负载均衡）
    const result = await assignAgent(conversationId)

    if (!result) {
      return res.status(503).json({
        success: false,
        message: '当前没有可用的在线客服，请稍后再试'
      })
    }

    res.json({
      success: true,
      data: {
        agentId: result.agentId,
        agentName: result.agentName
      }
    })
  } catch (error) {
    console.error('转接失败:', error)
    res.status(500).json({
      success: false,
      message: '转接失败'
    })
  }
})

// 提交满意度评分
router.post('/satisfaction', async (req, res) => {
  try {
    const { conversationId, rating, feedback } = req.body

    if (!conversationId || !rating) {
      return res.status(400).json({
        success: false,
        message: '缺少必要参数'
      })
    }

    await run(
      `UPDATE conversations SET satisfaction = ?, feedback = ?, status = 'closed', updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [rating, feedback || '', conversationId]
    )

    res.json({
      success: true,
      data: null
    })
  } catch (error) {
    console.error('提交满意度失败:', error)
    res.status(500).json({
      success: false,
      message: '提交失败'
    })
  }
})

export default router
