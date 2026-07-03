// 意图识别服务（基于规则，后续可集成 CodeBuddy SDK）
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

// 模拟 CodeBuddy SDK 的意图识别（后续替换为真实 SDK）
export const recognizeIntentWithSDK = async (message) => {
  // TODO: 集成真实的 CodeBuddy SDK
  // 目前使用规则识别
  return recognizeIntent(message)
}
