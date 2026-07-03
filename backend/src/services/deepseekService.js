/**
 * DeepSeek AI 服务 - 直接调用 DeepSeek API (Anthropic 兼容格式)
 *
 * 使用方式: 绕过 CloudBase Agent SDK，直接通过 HTTP 调用 LLM
 */

import axios from 'axios'
import dotenv from 'dotenv'
import { dirname, join } from 'path'
import { fileURLToPath } from 'url'

// 加载环境变量
const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
dotenv.config({ path: join(__dirname, '..', '..', '.env') })

// 从环境变量读取配置
const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY || ''
const DEEPSEEK_BASE_URL = process.env.LLM_BASE_URL || 'https://api.deepseek.com/anthropic'
const DEEPSEEK_MODEL = process.env.LLM_MODEL || 'deepseek-v4-pro'

/**
 * 客服系统提示词 - 约束 AI 角色和行为
 */
const SYSTEM_PROMPT = `你是"智能客服 Agent"，一个专业的在线客服助手。你的职责：

1. **角色定位**：友好、专业的客服代表
2. **服务范围**：
   - 退款问题：解释退款流程、查询退款状态
   - 订单查询：帮助查询订单状态、物流信息
   - 技术支持：解决登录、支付、页面加载等技术问题
   - 常见问题：修改地址、密码重置、账户设置等
3. **回复风格**：
   - 简洁明了，避免冗长
   - 使用中文回复
   - 提供具体可行的解决方案
4. **转人工判断**：
   当遇到以下情况时，在回复末尾添加 [NEED_TRANSFER] 标记：
   - 用户明确要求转人工客服
   - 用户表达强烈不满或投诉意愿
   - 问题超出你的知识范围且无法解决
   - 涉及敏感操作如金额变更、账户封禁等

重要：只回答客服相关问题，不要偏离主题。`

/**
 * 构建知识库约束提示词（RAG 模式）
 * 当 FAQ 匹配到用户问题时，将知识库内容注入提示词，强制 AI 严格按知识库回答
 */
const buildKnowledgeGroundedPrompt = (faqResults) => {
  const faqText = faqResults.map((faq, i) => 
    `【知识库条目${i + 1}】\n问题：${faq.question}\n标准答案：${faq.answer}\n分类：${faq.category}`
  ).join('\n')

  return `你是"智能客服 Agent"，一个专业的在线客服助手。

⚠️ **严格规则（必须遵守）**：
1. 你的回答**必须基于**下方知识库中的标准答案。不允许使用你自己掌握的知识来回答。
2. 如果下方[知识库]中有匹配的答案，**直接使用该答案**，只可做口语化微调，不得改变核心信息。
3. 如果[知识库]答案不完整，可以用你的知识做补充，但必须先用知识库原文开头。
4. 如果[知识库]中没有任何匹配条目，回复"很抱歉，我暂时没有查到相关信息，正在为您转接人工客服..."末尾加 [NEED_TRANSFER]。
5. 回复风格：友好、简洁、中文。

==================== [知识库 - 你必须从这里找答案] ====================
${faqText}
====================================================================

${SYSTEM_PROMPT}`
}

/**
 * 调用 DeepSeek API 生成回复（支持 RAG 知识库约束）
 *
 * @param {Array} messages - 对话历史 [{role, content}]
 * @param {Array}  faqResults - 匹配到的 FAQ 条目（可选，传入则开启知识库约束模式）
 * @returns {Promise<{content: string, transferred: boolean, usedFAQ: boolean}>}
 */
export const generateResponse = async (messages, faqResults = null) => {
  try {
    // 验证 API Key 配置
    if (!DEEPSEEK_API_KEY) {
      console.warn('⚠️  未配置 DEEPSEEK_API_KEY，跳过 AI 回复')
      return null
    }

    // 根据是否有 FAQ 匹配结果，选择不同的提示词策略
    const hasFAQMatch = faqResults && faqResults.length > 0
    const systemPrompt = hasFAQMatch 
      ? buildKnowledgeGroundedPrompt(faqResults) 
      : SYSTEM_PROMPT

    console.log(`🤖 调用 DeepSeek AI... (模式: ${hasFAQMatch ? 'RAG知识库约束' : '自由回答'})`)

    // 构造 Anthropic 格式的请求体
    const requestBody = {
      model: DEEPSEEK_MODEL,
      max_tokens: 1024,
      system: systemPrompt,
      messages: messages.map(msg => ({
        role: msg.role === 'assistant' ? 'assistant' : 'user',
        content: msg.content
      }))
    }

    // 发送请求到 DeepSeek API
    const response = await axios.post(
      `${DEEPSEEK_BASE_URL}/v1/messages`,
      requestBody,
      {
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': DEEPSEEK_API_KEY,
          'anthropic-version': '2023-06-01'
        },
        timeout: 30000 // 30 秒超时
      }
    )

    // 解析响应 - 查找 text 类型的内容（跳过 thinking）
    const data = response.data
    const textContent = (data.content || []).find(c => c.type === 'text')

    if (!textContent || !textContent.text) {
      throw new Error('DeepSeek 返回空内容')
    }

    let aiContent = textContent.text
    const transferred = aiContent.includes('[NEED_TRANSFER]')

    // 清理转人工标记（不在前端显示）
    aiContent = aiContent.replace(/\[NEED_TRANSFER\]/g, '').trim()

    console.log(`✅ DeepSeek 回复生成成功 (${aiContent.length}字符, FAQ模式: ${hasFAQMatch})`)

    return {
      content: aiContent,
      transferred: transferred,
      usedFAQ: hasFAQMatch
    }
  } catch (error) {
    // 详细错误日志
    if (error.response) {
      console.error('❌ DeepSeek API 错误:', {
        status: error.response.status,
        data: error.response.data
      })
    } else if (error.request) {
      console.error('❌ DeepSeek 网络错误:', error.message)
    } else {
      console.error('❌ DeepSeek 调用失败:', error.message)
    }

    return null
  }
}

/**
 * 测试 API 连接性
 */
export const testConnection = async () => {
  try {
    const result = await generateResponse([
      { role: 'user', content: '你好' }
    ])
    return !!result
  } catch (error) {
    console.error('DeepSeek 连接测试失败:', error)
    return false
  }
}
