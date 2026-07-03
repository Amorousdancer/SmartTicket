import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { initDatabase, closeDatabase } from './db/sqlite.js'
import chatRoutes from './routes/chat.js'
import adminRoutes from './routes/admin.js'
import { mountAgentRoutes } from './agent/routes.js'

// 加载环境变量
dotenv.config()

const app = express()
const PORT = process.env.PORT || 3001

// 中间件
app.use(cors())
app.use(express.json())

// 路由
app.use('/api', chatRoutes)
app.use('/api/admin', adminRoutes)

// 健康检查
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// 404 处理
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: '接口不存在'
  })
})

// 错误处理
app.use((err, req, res, next) => {
  console.error('服务器错误:', err)
  res.status(500).json({
    success: false,
    message: '服务器内部错误'
  })
})

// 启动服务器
const startServer = async () => {
  try {
    // 初始化数据库
    await initDatabase()
    console.log('数据库初始化完成')

    // 挂载 CloudBase Agent SDK 路由（异步，失败则回退规则模式）
    await mountAgentRoutes(app)

    // 启动 HTTP 服务器
    app.listen(PORT, () => {
      console.log(`服务器运行在 http://localhost:${PORT}`)
      console.log(`API 文档: http://localhost:${PORT}/api`)
    })
  } catch (error) {
    console.error('启动服务器失败:', error)
    process.exit(1)
  }
}

startServer()

// 优雅退出
process.on('SIGINT', async () => {
  console.log('正在关闭服务器...')
  try {
    await closeDatabase()
    console.log('数据库连接已关闭')
  } catch (e) {
    // 忽略关闭错误
  }
  process.exit(0)
})
