import { Router } from 'express'
import { handleChat, getConversation, getConversations } from '../services/chatService.js'
import { searchFAQ } from '../services/faqService.js'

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

// 请求转接人工客服
router.post('/transfer', async (req, res) => {
  try {
    const { conversationId } = req.body

    if (!conversationId) {
      return res.status(400).json({
        success: false,
        message: '缺少对话ID'
      })
    }

    // 更新对话状态为 transferred
    const { run, get } = await import('../db/sqlite.js')
    await run(
      `UPDATE conversations SET status = 'transferred', updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [conversationId]
    )

    // 模拟分配人工客服
    const agentId = `agent_${Math.random().toString(36).substr(2, 6)}`

    res.json({
      success: true,
      data: { agentId }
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

    const { run } = await import('../db/sqlite.js')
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
