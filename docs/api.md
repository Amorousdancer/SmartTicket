# API 文档

## 基础信息

- 基础 URL: `http://localhost:3001/api`
- 数据格式: JSON
- 字符编码: UTF-8

## 用户端 API

### 1. 发送消息

**接口**: `POST /chat`

**请求体**:
```json
{
  "conversationId": "conv_1234567890",
  "message": "我想退款"
}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "id": "conv_1234567890",
    "userId": "user_1234567890",
    "messages": [...],
    "intent": "refund",
    "status": "active",
    "agentId": null,
    "satisfaction": null,
    "feedback": null,
    "createdAt": 1234567890000,
    "updatedAt": 1234567890000
  }
}
```

### 2. 搜索 FAQ

**接口**: `GET /chat/faq/search?q=退款`

**响应**:
```json
{
  "success": true,
  "data": [
    {
      "id": "1",
      "question": "如何申请退款？",
      "answer": "您可以在订单详情页面点击...",
      "category": "refund",
      "keywords": ["退款", "申请退款"],
      "score": 0.92
    }
  ]
}
```

### 3. 请求转接人工客服

**接口**: `POST /chat/transfer`

**请求体**:
```json
{
  "conversationId": "conv_1234567890"
}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "agentId": "agent_abc123"
  }
}
```

### 4. 提交满意度评分

**接口**: `POST /chat/satisfaction`

**请求体**:
```json
{
  "conversationId": "conv_1234567890",
  "rating": 5,
  "feedback": "服务很好"
}
```

**响应**:
```json
{
  "success": true,
  "data": null
}
```

## 管理端 API

### 5. 获取对话列表

**接口**: `GET /admin/conversations?page=1&pageSize=20`

**响应**:
```json
{
  "success": true,
  "data": {
    "list": [...],
    "total": 100
  }
}
```

### 6. 获取对话详情

**接口**: `GET /admin/conversations/:id`

**响应**:
```json
{
  "success": true,
  "data": {
    "id": "conv_1234567890",
    "userId": "user_1234567890",
    "messages": [...],
    "intent": "refund",
    "status": "closed",
    "agentId": null,
    "satisfaction": 5,
    "feedback": "满意",
    "createdAt": 1234567890000,
    "updatedAt": 1234567890000
  }
}
```

### 7. 获取满意度统计

**接口**: `GET /admin/stats/satisfaction`

**响应**:
```json
{
  "success": true,
  "data": {
    "totalConversations": 100,
    "transferredCount": 15,
    "averageSatisfaction": 4.2,
    "intentDistribution": [...],
    "satisfactionDistribution": [...]
  }
}
```

### 8. 获取意图分布统计

**接口**: `GET /admin/stats/intents`

**响应**:
```json
{
  "success": true,
  "data": {
    "totalConversations": 100,
    "transferredCount": 15,
    "averageSatisfaction": 4.2,
    "intentDistribution": [
      { "intent": "refund", "count": 30 },
      { "intent": "order_query", "count": 50 },
      { "intent": "tech_support", "count": 15 },
      { "intent": "unknown", "count": 5 }
    ],
    "satisfactionDistribution": [...]
  }
}
```

## 数据模型

### Message（消息）

```typescript
interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: number
  isTransfer?: boolean
}
```

### Conversation（对话）

```typescript
interface Conversation {
  id: string
  userId: string
  messages: Message[]
  intent: 'refund' | 'order_query' | 'tech_support' | 'unknown'
  status: 'active' | 'transferred' | 'closed'
  agentId?: string
  satisfaction?: number
  feedback?: string
  createdAt: number
  updatedAt: number
}
```

### FAQItem（FAQ 项）

```typescript
interface FAQItem {
  id: string
  question: string
  answer: string
  category: 'refund' | 'order_query' | 'tech_support' | 'unknown'
  keywords: string[]
  score?: number
}
```

## 错误码

| 状态码 | 说明 |
|--------|------|
| 200 | 成功 |
| 400 | 请求参数错误 |
| 404 | 资源不存在 |
| 500 | 服务器内部错误 |
