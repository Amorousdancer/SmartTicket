# 智能客服 Agent (SmartTicket)

> 基于 DeepSeek LLM + RAG 知识库的智能客服 Web 应用，支持多轮对话、意图识别、自动转人工、满意度评价和后台管理。

## ✨ 功能特性

### 🤖 AI 智能客服
- **DeepSeek v4-pro 大模型驱动** — 通过 Anthropic 兼容 API 调用，生成专业客服回复
- **多轮对话记忆** — 保持完整上下文，理解用户连续提问
- **RAG 知识库约束** — FAQ 命中时强制 AI 按知识库原文回答，避免幻觉
- **智能转人工** — AI 自动判断何时需要转接人工客服（投诉/超范围/敏感操作）

### 📚 FAQ 知识库
- **关键词检索** — 基于问题文本和关键词的多维度匹配
- **动态评分** — 根据匹配位置动态计算相似度分数
- **可视化管理** — 后台图形界面增删改查，无需写代码
- **三级降级** — AI → FAQ → 规则模板，确保始终有回复

### 🎯 意图识别
- **自动分类** — 退款 / 订单查询 / 技术支持 / 其他
- **标签展示** — 前端实时显示当前对话意图类型
- **统计聚合** — 管理后台按意图分布统计

### 👥 转人工客服
- **负载均衡** — 自动分配当前接单量最少的在线客服
- **状态管理** — 客服在线/离线/繁忙状态跟踪
- **并发控制** — 每个客服最大并发接待数限制

### 📊 管理后台
- **会话记录** — 查看所有对话历史，支持详情弹窗
- **满意度统计** — 平均评分、评分分布、意图分布
- **FAQ 管理** — 图形化知识库增删改查界面
- **数据看板** — 实时统计概览

## 🛠️ 技术栈

| 层级 | 技术 | 说明 |
|------|------|------|
| **前端** | Vue 3 + TypeScript | 渐进式前端框架 |
| **UI 组件** | Element Plus | 企业级 UI 组件库 |
| **构建工具** | Vite 5 | 下一代前端构建工具 |
| **路由** | Vue Router 4 | 官方路由管理器 |
| **后端** | Node.js + Express | 轻量级 Web 服务框架 |
| **数据库** | sql.js (SQLite WASM) | 纯 JavaScript SQLite 实现，无需原生编译 |
| **AI 引擎** | DeepSeek v4-pro | Anthropic 兼容 API 格式 |
| **HTTP 客户端** | Axios | Promise 风格 HTTP 请求库 |
| **版本管理** | Git | Conventional Commits 规范 |

## 🏗️ 系统架构

```
┌─────────────────────────────────────────────────────────┐
│                    用户浏览器 (Vue 3)                     │
│  ┌──────────┐  ┌──────────────┐  ┌───────────────────┐  │
│  │ 聊天界面  │  │  管理后台     │  │  FAQ 知识库管理   │  │
│  │ ChatView │  │ Conversations│  │  FAQManagement    │  │
│  │          │  │  StatsView   │  │  View             │  │
│  └────┬─────┘  └──────┬───────┘  └────────┬──────────┘  │
│       │               │                   │              │
│       └───────────────┼───────────────────┘              │
│                       │ HTTP / API                       │
└───────────────────────┼─────────────────────────────────┘
                        │ Vite Proxy (/api → :3001)
┌───────────────────────┼─────────────────────────────────┐
│                Express Server (Port 3001)                │
│                       │                                  │
│  ┌────────────────────┼──────────────────────────────┐  │
│  │            chatService.js (核心调度)                │  │
│  │                    │                               │  │
│  │  ┌─────────────────┼─────────────────────┐        │  │
│  │  │    1. DeepSeek AI (RAG 知识库约束)     │        │  │
│  │  │       ↕ DeepSeek API                   │        │  │
│  │  │    2. FAQ 检索 (关键词匹配)             │        │  │
│  │  │    3. 规则模板 (意图兜底)               │        │  │
│  │  └─────────────────┬─────────────────────┘        │  │
│  │                    │                               │  │
│  │  ┌─────────────────┼─────────────────────┐        │  │
│  │  │  intentService  │  agentService        │        │  │
│  │  │  (意图识别)      │  (转人工负载均衡)    │        │  │
│  │  └─────────────────┴─────────────────────┘        │  │
│  └────────────────────────────────────────────────────┘  │
│                       │                                  │
│  ┌────────────────────┼──────────────────────────────┐  │
│  │         sql.js (SQLite WASM) 数据库                 │  │
│  │  ┌──────────┐ ┌──────┐ ┌──────────┐ ┌───────┐    │  │
│  │  │conversa- │ │ faq  │ │  agents  │ │stats  │    │  │
│  │  │  tions   │ │      │ │          │ │       │    │  │
│  │  └──────────┘ └──────┘ └──────────┘ └───────┘    │  │
│  └────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
```

## 📁 目录结构

```
intelligent-customer-service/
├── backend/                         # 后端服务
│   ├── .env                         # 环境变量配置
│   ├── .env.example                 # 配置模板
│   ├── package.json
│   ├── src/
│   │   ├── index.js                 # 入口文件，Express 服务启动
│   │   ├── routes/
│   │   │   ├── chat.js              # 聊天 + FAQ CRUD API
│   │   │   └── admin.js             # 管理后台 API
│   │   ├── services/
│   │   │   ├── deepseekService.js   # DeepSeek AI 调用 + RAG 约束
│   │   │   ├── chatService.js       # 核心聊天逻辑调度
│   │   │   ├── intentService.js     # 意图识别
│   │   │   ├── faqService.js        # FAQ 检索
│   │   │   ├── agentService.js      # 转人工负载均衡
│   │   │   └── statsService.js      # 统计查询
│   │   ├── agent/
│   │   │   ├── customerServiceAgent.js  # Agent 定义
│   │   │   └── routes.js            # Agent 路由（已禁用）
│   │   └── db/
│   │       ├── sqlite.js            # sql.js 数据库封装
│   │       └── schema.sql           # 数据库表结构 + 种子数据
│   └── database.sqlite              # SQLite 数据文件（运行时生成）
│
├── frontend/                        # 前端应用
│   ├── package.json
│   ├── vite.config.ts               # Vite 配置 + API 代理
│   ├── src/
│   │   ├── main.ts                  # 应用入口
│   │   ├── App.vue                  # 根组件
│   │   ├── router/
│   │   │   └── index.ts             # 路由配置
│   │   ├── api/
│   │   │   └── chat.ts              # API 请求封装
│   │   ├── types/
│   │   │   └── chat.ts              # TypeScript 类型定义
│   │   ├── components/
│   │   │   ├── ChatWindow.vue       # 聊天窗口
│   │   │   └── MessageBubble.vue    # 消息气泡
│   │   └── views/
│   │       ├── ChatView.vue         # 聊天页
│   │       ├── AdminView.vue        # 管理后台布局
│   │       ├── ConversationsView.vue # 会话记录
│   │       ├── StatsView.vue        # 统计面板
│   │       └── FAQManagementView.vue # FAQ 知识库管理
│   └── index.html
│
├── .gitignore
└── README.md
```

## 🚀 快速开始

### 环境要求

- **Node.js** >= 18.0.0
- **npm** >= 9.0.0

### 1. 克隆项目

```bash
git clone https://github.com/Amorousdancer/SmartTicket.git
cd SmartTicket
```

### 2. 配置后端

```bash
cd backend
npm install

# 创建环境变量配置
cat > .env << 'EOF'
PORT=3001
NODE_ENV=development
DATABASE_PATH=./database.sqlite
DEEPSEEK_API_KEY=your_api_key_here
LLM_BASE_URL=https://api.deepseek.com/anthropic
LLM_MODEL=deepseek-v4-pro
LLM_PROVIDER=deepseek
EOF

# 启动后端服务
npm run dev
```

### 3. 配置前端

```bash
cd frontend
npm install

# 启动前端开发服务器
npm run dev
```

### 4. 访问应用

| 页面 | 地址 |
|------|------|
| 智能客服聊天 | http://localhost:5173 |
| 管理后台 - 会话记录 | http://localhost:5173/admin/conversations |
| 管理后台 - 满意度统计 | http://localhost:5173/admin/stats |
| 管理后台 - FAQ 知识库 | http://localhost:5173/admin/faq |

## 📡 API 文档

### 聊天接口

#### 发送消息

```http
POST /api/chat
Content-Type: application/json

{
  "conversationId": "conv_123456",
  "message": "我要退款"
}
```

**响应示例：**

```json
{
  "success": true,
  "data": {
    "id": "conv_123456",
    "messages": [
      { "role": "user", "content": "我要退款" },
      { "role": "assistant", "content": "好的，我来帮您处理退款..." }
    ],
    "intent": "refund",
    "status": "active"
  }
}
```

#### 转接人工客服

```http
POST /api/transfer
Content-Type: application/json

{
  "conversationId": "conv_123456"
}
```

#### 提交满意度评价

```http
POST /api/satisfaction
Content-Type: application/json

{
  "conversationId": "conv_123456",
  "rating": 5,
  "feedback": "服务很好"
}
```

### FAQ 知识库管理

| 方法 | 路径 | 说明 |
|------|------|------|
| `GET` | `/api/faq/search?q=退款` | 搜索 FAQ |
| `GET` | `/api/faq/list` | 获取全部 FAQ |
| `POST` | `/api/faq/add` | 添加 FAQ |
| `PUT` | `/api/faq/update/:id` | 更新 FAQ |
| `DELETE` | `/api/faq/delete/:id` | 删除 FAQ |

### 管理后台

| 方法 | 路径 | 说明 |
|------|------|------|
| `GET` | `/api/admin/conversations` | 会话列表（分页） |
| `GET` | `/api/admin/conversations/:id` | 会话详情 |
| `GET` | `/api/admin/stats/satisfaction` | 满意度统计 |
| `GET` | `/api/admin/stats/intents` | 意图分布统计 |

## 🧠 RAG 知识库约束机制

系统采用 **检索增强生成 (RAG)** 模式，确保 AI 严格按知识库回答：

```
用户提问
    ↓
FAQ 检索（关键词 + 文本匹配）
    ↓
┌─────────────────┐     ┌─────────────────────┐
│  FAQ 命中 ✅     │     │  FAQ 未命中 ❌       │
│  注入约束 Prompt  │     │  使用普通 Prompt     │
│  "必须按知识库答" │     │  "自由回答"          │
└────────┬────────┘     └──────────┬──────────┘
         ↓                         ↓
    DeepSeek AI               DeepSeek AI
    (严格模式)                (自由模式)
         ↓                         ↓
    回复 = 知识库原文          回复 = AI 生成
```

**约束提示词核心规则：**
1. 必须基于知识库中的标准答案回答
2. 不允许使用自己掌握的知识回答
3. 知识库不匹配时转人工并标记 `[NEED_TRANSFER]`

## 📦 FAQ 知识库数据

初始预设 6 条 FAQ：

| ID | 分类 | 问题 | 关键词 |
|----|------|------|--------|
| 1 | 退款 | 如何申请退款？ | 退款,申请退款,退货 |
| 2 | 退款 | 退款需要多久到账？ | 退款,到账时间,退款周期 |
| 3 | 订单 | 如何查询我的订单？ | 查询订单,订单状态,我的订单 |
| 4 | 订单 | 订单多久能发货？ | 发货时间,物流,配送 |
| 5 | 技术支持 | 产品出现质量问题怎么办？ | 质量问题,故障,维修,换货 |
| 6 | 技术支持 | 如何联系技术支持？ | 技术支持,联系方式,客服电话 |

**扩展方式：** 访问 `/admin/faq` 页面直接增删改查。

## ⚙️ 环境变量说明

| 变量名 | 默认值 | 说明 |
|--------|--------|------|
| `PORT` | `3001` | 后端服务端口 |
| `NODE_ENV` | `development` | 运行环境 |
| `DATABASE_PATH` | `./database.sqlite` | 数据库文件路径 |
| `DEEPSEEK_API_KEY` | — | DeepSeek API 密钥（必填） |
| `LLM_BASE_URL` | `https://api.deepseek.com/anthropic` | LLM API 地址 |
| `LLM_MODEL` | `deepseek-v4-pro` | 使用的模型名称 |
| `LLM_PROVIDER` | `deepseek` | LLM 提供商 |

## 📝 Git 提交规范

项目遵循 [Conventional Commits](https://www.conventionalcommits.org/) 规范：

```
type(scope): 简短描述

- 具体改动 1
- 具体改动 2
```

**type 类型：**

| type | 说明 |
|------|------|
| `feat` | 新功能 |
| `fix` | Bug 修复 |
| `refactor` | 代码重构 |
| `docs` | 文档变更 |
| `style` | 代码格式 |
| `test` | 测试相关 |
| `chore` | 构建/工具变更 |
| `perf` | 性能优化 |

## 📄 License

MIT
