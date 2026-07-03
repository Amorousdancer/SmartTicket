# 智能客服 Agent Web 应用

基于 **CloudBase Agent SDK**（腾讯云开发 AI Agent SDK）+ DeepSeek LLM 的智能客服 Agent 应用，支持多轮对话、FAQ 知识库检索、意图识别、自动转人工、对话历史持久化和管理后台。

## 功能特性

- ✅ **多轮对话**: 基于 CloudBase Agent SDK + LangChain，支持上下文感知的连续对话
- ✅ **FAQ 知识库检索**: 根据用户问题检索 FAQ 库，返回匹配答案
- ✅ **意图识别**: 自动识别用户意图（退款/查询订单/技术支持）
- ✅ **自动转人工**: 当 Agent 无法解决时，通过 LangChain Tool 自动转接人工客服
- ✅ **对话历史持久化**: 所有对话记录存储到 SQLite 数据库
- ✅ **管理后台**: 查看对话记录、满意度统计
- ✅ **AG-UI 协议**: 前端可通过 @ag-ui/client 直接连接 Agent

## 技术栈

### AI 能力
- **CloudBase Agent SDK** (`@cloudbase/agent-server`) - AG-UI 协议 Agent 服务
- **LangChain** - Agent 编排框架
- **DeepSeek** - LLM 大模型（通过 OpenAI 兼容接口）

### 前端
- Vue 3 + TypeScript
- Vite
- Element Plus
- Axios
- Vue Router

### 后端
- Node.js + Express
- SQLite
- dotenv

## 项目结构

```
intelligent-customer-service/
├── frontend/                  # Vue 3 前端
│   ├── src/
│   │   ├── components/        # 组件
│   │   ├── views/             # 页面
│   │   ├── router/            # 路由
│   │   ├── types/             # TypeScript 类型
│   │   └── api/               # API 调用
│   ├── package.json
│   └── vite.config.ts
├── backend/                   # Node.js 后端
│   ├── src/
│   │   ├── routes/            # API 路由
│   │   ├── services/          # 业务逻辑
│   │   ├── db/                # 数据库
│   │   └── index.js           # 入口文件
│   ├── package.json
│   └── .env
├── docs/                       # 文档
├── README.md
└── .gitignore
```

## 快速开始

### 安装依赖

```bash
# 安装前端依赖
cd frontend
npm install

# 安装后端依赖
cd ../backend
npm install
```

### 启动开发服务器

```bash
# 启动后端服务器（终端 1）
cd backend
npm run dev

# 启动前端开发服务器（终端 2）
cd frontend
npm run dev
```

### 访问应用

- 用户聊天页面: http://localhost:3000
- 管理后台: http://localhost:3000/admin
- 后端 API: http://localhost:3001

## API 文档

详见 [docs/api.md](docs/api.md)

## Git 版本管理

```bash
# 初始化 Git 仓库
git init

# 添加文件
git add .

# 提交
git commit -m "feat: 初始化智能客服 Agent 项目"

# 创建开发分支
git checkout -b dev
```

## 待完成

- [ ] 配置 DeepSeek API Key（在 `backend/.env` 中填入）
- [ ] 完善对话详情查看功能
- [ ] 添加用户认证
- [ ] 优化 FAQ 检索算法（支持语义搜索）
- [ ] 添加单元测试
- [ ] 部署配置

## 许可证

MIT
