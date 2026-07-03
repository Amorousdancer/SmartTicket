/**
 * Agent 路由集成 - 将 CloudBase Agent SDK 的 AG-UI 端点挂载到 Express 应用
 *
 * 提供两个层面：
 * 1. AG-UI 协议端点（/api/agent/send-message 等）：供前端 @ag-ui/client 直接调用
 * 2. 内部 chatService 调用：通过 fetch 调用本地 Agent 端点获取回复
 *
 * 注意：@cloudbase/agent-server 是 ESM 包，此处使用动态 import
 */
import { Router } from 'express'

const router = Router()

let agentRoutesMounted = false

/**
 * 将 CloudBase Agent SDK 的路由挂载到 Express 应用
 * 由于 SDK 是 ESM 且依赖较重，采用懒加载方式
 */
export const mountAgentRoutes = async (app) => {
  if (agentRoutesMounted) return

  try {
    // 动态导入 ESM 模块
    const { createExpressRoutes } = await import('@cloudbase/agent-server')
    const { createCustomerServiceAgent } = await import('./customerServiceAgent.js')

    createExpressRoutes({
      createAgent: () => ({ agent: createCustomerServiceAgent() }),
      express: app,
      basePath: '/api/agent/'
    })

    agentRoutesMounted = true
    console.log('✅ CloudBase Agent SDK 路由已挂载到 /api/agent/')
    console.log('   - AG-UI 端点: /api/agent/send-message')
    console.log('   - 健康检查: /api/agent/healthz')
  } catch (error) {
    console.error('⚠️  CloudBase Agent SDK 加载失败，将回退到规则模式:', error.message)
    console.error('   请确保已安装依赖: npm install @cloudbase/agent-server @cloudbase/agent-adapter-langchain langchain @langchain/openai @langchain/langgraph zod')
  }
}

/**
 * 调用 Agent 获取回复（供 chatService 使用）
 * 通过内部 HTTP 调用 AG-UI 端点
 *
 * @param {Array} messages - 消息历史 [{role, content}, ...]
 * @param {string} threadId - 对话线程 ID（用于多轮对话上下文）
 * @returns {Promise<{content: string, transferred: boolean}>}
 */
export const callAgent = async (messages, threadId) => {
  const agentUrl = `http://localhost:${process.env.PORT || 3001}/api/agent/send-message`

  try {
    const response = await fetch(agentUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages,
        threadId,
        runId: `run_${Date.now()}`
      })
    })

    if (!response.ok) {
      throw new Error(`Agent 调用失败: ${response.status}`)
    }

    // AG-UI 协议返回 SSE 流，这里简单解析文本内容
    const text = await response.text()
    const { content, transferred } = parseAgentResponse(text)

    return { content, transferred }
  } catch (error) {
    console.error('Agent 调用失败，回退到规则模式:', error.message)
    return null
  }
}

/**
 * 解析 AG-UI SSE 响应，提取文本内容和转人工标记
 * AG-UI 事件格式：
 *   data: {"type":"TEXT_MESSAGE_CONTENT","content":"..."}
 *   data: {"type":"TOOL_CALL","name":"transfer_to_human","args":{"reason":"..."}}
 */
const parseAgentResponse = (sseText) => {
  const lines = sseText.split('\n')
  let content = ''
  let transferred = false

  for (const line of lines) {
    if (line.startsWith('data: ')) {
      try {
        const event = JSON.parse(line.slice(6))
        if (event.type === 'TEXT_MESSAGE_CONTENT' && event.content) {
          content += event.content
        }
        // 检测 TOOL_CALL 事件中的转人工工具调用
        if (event.type === 'TOOL_CALL' && event.name === 'transfer_to_human') {
          transferred = true
        }
      } catch (e) {
        // 忽略解析错误的行
      }
    }
  }

  // 兜底：通过内容关键词检测
  if (!transferred && content) {
    transferred = content.includes('已为您转接') || /转.*人工/.test(content)
  }

  return { 
    content: content || '抱歉，我暂时无法处理您的问题。', 
    transferred 
  }
}

export default router
