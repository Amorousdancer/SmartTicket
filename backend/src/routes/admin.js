import { Router } from 'express'
import { get, query } from '../db/sqlite.js'

const router = Router()

// 获取对话列表（分页）
router.get('/conversations', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1
    const pageSize = parseInt(req.query.pageSize) || 20
    const offset = (page - 1) * pageSize

    const list = await query(
      `SELECT * FROM conversations ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [pageSize, offset]
    )

    const countResult = await get('SELECT COUNT(*) as total FROM conversations')
    const total = countResult.total

    const formattedList = list.map(conv => ({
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
    }))

    res.json({
      success: true,
      data: { list: formattedList, total }
    })
  } catch (error) {
    console.error('获取对话列表失败:', error)
    res.status(500).json({
      success: false,
      message: '获取失败'
    })
  }
})

// 获取对话详情
router.get('/conversations/:id', async (req, res) => {
  try {
    const { id } = req.params

    const conversation = await get(
      'SELECT * FROM conversations WHERE id = ?',
      [id]
    )

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: '对话不存在'
      })
    }

    res.json({
      success: true,
      data: {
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
    })
  } catch (error) {
    console.error('获取对话详情失败:', error)
    res.status(500).json({
      success: false,
      message: '获取失败'
    })
  }
})

// 获取满意度统计
router.get('/stats/satisfaction', async (req, res) => {
  try {
    const totalResult = await get('SELECT COUNT(*) as total FROM conversations')
    const transferredResult = await get(
      "SELECT COUNT(*) as total FROM conversations WHERE status = 'transferred'"
    )
    const satisfactionResult = await get(
      'SELECT AVG(satisfaction) as avg FROM conversations WHERE satisfaction IS NOT NULL'
    )
    const satisfactionDist = await query(
      `SELECT satisfaction as rating, COUNT(*) as count 
       FROM conversations 
       WHERE satisfaction IS NOT NULL 
       GROUP BY satisfaction`
    )

    res.json({
      success: true,
      data: {
        totalConversations: totalResult.total,
        transferredCount: transferredResult.total,
        averageSatisfaction: satisfactionResult.avg || 0,
        intentDistribution: [],
        satisfactionDistribution: satisfactionDist.map(item => ({
          rating: item.rating,
          count: item.count
        }))
      }
    })
  } catch (error) {
    console.error('获取满意度统计失败:', error)
    res.status(500).json({
      success: false,
      message: '获取失败'
    })
  }
})

// 获取意图分布统计
router.get('/stats/intents', async (req, res) => {
  try {
    const intentDist = await query(
      `SELECT intent, COUNT(*) as count 
       FROM conversations 
       GROUP BY intent`
    )

    res.json({
      success: true,
      data: {
        totalConversations: 0,
        transferredCount: 0,
        averageSatisfaction: 0,
        intentDistribution: intentDist.map(item => ({
          intent: item.intent,
          count: item.count
        })),
        satisfactionDistribution: []
      }
    })
  } catch (error) {
    console.error('获取意图统计失败:', error)
    res.status(500).json({
      success: false,
      message: '获取失败'
    })
  }
})

export default router
