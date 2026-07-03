// 意图识别服务
// 规则识别作为基础 + CloudBase Agent SDK 作为增强（通过 chatService 调用 Agent 时由 LLM 推断）

export const recognizeIntent = (message) => {
  const intentRules = [
    {
      intent: 'refund',
      keywords: ['退款', '退货', '退钱', '返还', '退款申请', '退货申请'],
      weight: 0.9
    },
    {
      intent: 'order_query',
      keywords: ['订单', '物流', '发货', '配送', '快递', '购买', '下单', '商品'],
      weight: 0.85
    },
    {
      intent: 'tech_support',
      keywords: ['问题', '故障', '错误', 'bug', '无法', '不能', '技术支持', '维修', '质量'],
      weight: 0.8
    }
  ]

  let maxScore = 0
  let recognizedIntent = 'unknown'

  for (const rule of intentRules) {
    for (const keyword of rule.keywords) {
      if (message.includes(keyword)) {
        if (rule.weight > maxScore) {
          maxScore = rule.weight
          recognizedIntent = rule.intent
        }
        break
      }
    }
  }

  return {
    intent: recognizedIntent,
    confidence: maxScore
  }
}

/**
 * 意图识别（兼容接口）
 * 当前使用规则识别，意图标签会随 Agent 回复一并更新
 * 真实的意图理解由 CloudBase Agent SDK + DeepSeek LLM 在对话中完成
 */
export const recognizeIntentWithSDK = async (message) => {
  return recognizeIntent(message)
}
