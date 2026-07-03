/**
 * 统计服务 - 集中管理所有统计查询逻辑
 *
 * 提供 getOverviewStats() 统一接口，返回完整的统计数据
 * /stats/satisfaction 和 /stats/intents 端点都从此获取数据
 */
import { query, get } from '../db/sqlite.js'

/**
 * 获取完整统计概览
 * @returns {Promise<Object>} 统计数据对象
 */
export const getOverviewStats = async () => {
  try {
    // 1. 总对话数
    const totalResult = await get('SELECT COUNT(*) as total FROM conversations')
    const totalConversations = totalResult?.total || 0

    // 2. 转人工数
    const transferredResult = await get(
      "SELECT COUNT(*) as count FROM conversations WHERE status = 'transferred'"
    )
    const transferredCount = transferredResult?.count || 0

    // 3. 平均满意度（仅计算已评分的对话）
    const satisfactionResult = await get(
      `SELECT AVG(satisfaction) as avg, COUNT(*) as rated_count 
       FROM conversations WHERE satisfaction IS NOT NULL`
    )
    const averageSatisfaction = satisfactionResult?.avg 
      ? Math.round(satisfactionResult.avg * 10) / 10 
      : null

    // 4. 意图分布
    const intentRows = await query(
      `SELECT intent, COUNT(*) as count 
       FROM conversations GROUP BY intent ORDER BY count DESC`
    )
    const intentDistribution = (intentRows || []).map(row => ({
      intent: row.intent,
      count: row.count
    }))

    // 5. 满意度分布（1-5 星各有多少）
    const satRows = await query(
      `SELECT satisfaction as rating, COUNT(*) as count 
       FROM conversations WHERE satisfaction IS NOT NULL 
       GROUP BY satisfaction ORDER BY satisfaction ASC`
    )
    const satisfactionDistribution = (satRows || []).map(row => ({
      rating: row.rating,
      count: row.count
    }))

    return {
      totalConversations,
      transferredCount,
      averageSatisfaction,
      intentDistribution,
      satisfactionDistribution
    }
  } catch (error) {
    console.error('获取统计概览失败:', error)
    throw error
  }
}
