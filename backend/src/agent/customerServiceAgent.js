/**
 * 智能客服 Agent - 基于 CloudBase Agent SDK + LangChain + DeepSeek
 *
 * 使用 @cloudbase/agent-server 的 createExpressRoutes 将 AG-UI 协议端点
 * 集成到现有 Express 应用中，无需单独启动 Agent 服务进程。
 *
 * Agent 工作流：
 *   1. 接收用户消息
 *   2. 系统提示词约束为"智能客服"，支持退款/订单查询/技术支持三类意图
 *   3. 当无法解决时，调用 transfer_to_human 工具转人工
 *   4. 通过 DeepSeek LLM 生成回复
 */
import { MemorySaver } from '@langchain/langgraph'
import { createAgent as createLangchainAgent } from 'langchain'
import { ChatOpenAI } from '@langchain/openai'
import { LangchainAgent, clientTools } from '@cloudbase/agent-adapter-langchain'
import { tool } from '@langchain/core/tools'
import { z } from 'zod'

// 系统提示词：约束 Agent 为智能客服角色
const SYSTEM_PROMPT = `你是一个专业的智能客服 Agent，负责处理用户的三类问题：

1. **退款问题 (refund)**：包括退款申请、退款进度、退款到账时间等
2. **订单查询 (order_query)**：包括订单状态、物流信息、发货时间等
3. **技术支持 (tech_support)**：包括产品故障、质量问题、维修等

## 工作规则：
- 礼貌、专业、简洁地回答用户问题
- 如果用户问题属于上述三类，给出针对性的解答
- 如果用户问题不在你的能力范围内，或问题过于复杂无法自动处理，请调用 transfer_to_human 工具转接人工客服
- 回答时不要提及你是 AI 模型，始终以"智能客服"的身份回应
- 回答控制在 200 字以内

## 常见 FAQ 参考：
- 退款申请：在订单详情页点击"申请退款"按钮，1-3 个工作日审核
- 退款到账：审核通过后 3-5 个工作日到账
- 订单查询：在"我的订单"页面查看
- 发货时间：24 小时内发货
- 质量问题：联系技术支持安排换货或维修
- 技术支持热线：400-123-4567`

// 转人工工具
const transferToHumanTool = tool(
  async ({ reason }) => {
    return `已为您转接人工客服。转接原因：${reason}。请稍候，人工客服将为您服务。`
  },
  {
    name: 'transfer_to_human',
    description: '当无法自动解决用户问题，或用户明确要求人工服务时，调用此工具转接人工客服',
    schema: z.object({
      reason: z.string().describe('转接人工的原因')
    })
  }
)

/**
 * 创建智能客服 Agent
 * @returns {LangchainAgent} AG-UI 兼容的 Agent 实例
 */
export const createCustomerServiceAgent = () => {
  // 配置 DeepSeek LLM（通过 OpenAI 兼容接口）
  const model = new ChatOpenAI({
    model: process.env.LLM_MODEL || 'deepseek-chat',
    apiKey: process.env.DEEPSEEK_API_KEY,
    baseURL: process.env.LLM_BASE_URL || 'https://api.deepseek.com/v1',
    temperature: 0.7
  })

  // 使用内存检查点保存对话状态（开发环境）
  // 生产环境建议替换为 CloudBaseSaver 实现持久化
  const checkpointer = new MemorySaver()

  // 创建 LangChain Agent，绑定转人工工具
  const lcAgent = createLangchainAgent({
    model,
    checkpointer,
    middleware: [clientTools()],
    tools: [transferToHumanTool],
    systemPrompt: SYSTEM_PROMPT
  })

  // 包装为 AG-UI 兼容的 Agent
  return new LangchainAgent({ agent: lcAgent })
}

export { SYSTEM_PROMPT, transferToHumanTool }
