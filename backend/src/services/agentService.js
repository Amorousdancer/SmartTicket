/**
 * 客服分配服务 - 负责将对话分配给在线客服
 *
 * 分配策略：简单负载均衡
 * - 从 agents 表中选择 status='online' 且 current_load < max_concurrent 的客服
 * - 按 current_load 升序排列，取负载最低的
 * - 无可用客服时返回 null
 */
import { query, run } from '../db/sqlite.js'

/**
 * 为对话分配一个在线客服（简单负载均衡）
 * @param {string} conversationId 对话 ID
 * @returns {Promise<{agentId: string, agentName: string}|null>}
 */
export const assignAgent = async (conversationId) => {
  try {
    // 1. 查找负载最低的在线客服
    const agents = await query(
      `SELECT id, name FROM agents 
       WHERE status = 'online' AND current_load < max_concurrent 
       ORDER BY current_load ASC LIMIT 1`
    )

    if (!agents || agents.length === 0) {
      console.warn('没有可用的在线客服')
      return null
    }

    const agent = agents[0]

    // 2. 更新对话状态和 assigned agent_id
    await run(
      `UPDATE conversations 
       SET status = 'transferred', agent_id = ?, updated_at = CURRENT_TIMESTAMP 
       WHERE id = ? AND status IN ('active', 'active')`,
      [agent.id, conversationId]
    )

    // 3. 增加该客服的当前负载计数
    await run(
      `UPDATE agents SET current_load = current_load + 1, updated_at = CURRENT_TIMESTAMP 
       WHERE id = ?`,
      [agent.id]
    )

    return {
      agentId: agent.id,
      agentName: agent.name
    }
  } catch (error) {
    console.error('分配客服失败:', error)
    return null
  }
}

/**
 * 获取所有客服列表及其状态
 */
export const getAllAgents = async () => {
  try {
    const agents = await query(
      `SELECT id, name, status, current_load, max_concurrent, created_at, updated_at 
       FROM agents ORDER BY name`
    )
    return agents || []
  } catch (error) {
    console.error('获取客服列表失败:', error)
    return []
  }
}
