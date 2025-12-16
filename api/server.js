import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import compression from 'compression'
import rateLimit from 'express-rate-limit'
import dotenv from 'dotenv'
import { sequelize } from './models/index.js'
import authRoutes from './routes/auth.js'
// import userRoutes from './routes/users.js'
// import foodRoutes from './routes/foods.js'
// import chatRoutes from './routes/chat.js'
// import knowledgeRoutes from './routes/knowledge.js'
// import databaseAdminRoutes from './routes/admin/database.js'
import analysisRoutes from './routes/analysis.js'

// 加载环境变量
dotenv.config()

const app = express()
const PORT = process.env.PORT || 3000

/**
 * 安全中间件配置
 */
app.use(helmet())
app.use(compression())

/**
 * CORS配置
 */
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}))

/**
 * 请求限流配置
 * 防止API被滥用
 */
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15分钟
  max: 100, // 限制每个IP每15分钟最多100个请求
  message: {
    error: '请求过于频繁，请稍后再试',
    code: 'RATE_LIMIT_EXCEEDED'
  }
})
app.use('/api/', limiter)

/**
 * 日志配置
 */
app.use(morgan('combined'))

/**
 * 请求体解析
 */
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))
// 静态资源：图片上传目录
app.use('/uploads', express.static('api/uploads'))

/**
 * 健康检查端点
 */
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  })
})

/**
 * API路由
 */
// 基础功能：图片分析与认证
app.use('/api/analysis', analysisRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/analysis', analysisRoutes)

/**
 * 404处理
 */
app.use('*', (req, res) => {
  res.status(404).json({
    error: '接口不存在',
    code: 'NOT_FOUND',
    path: req.originalUrl
  })
})

/**
 * 全局错误处理
 */
app.use((err, req, res, next) => {
  console.error('全局错误:', err)
  
  // JWT错误处理
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      error: '无效的认证令牌',
      code: 'INVALID_TOKEN'
    })
  }
  
  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      error: '认证令牌已过期',
      code: 'TOKEN_EXPIRED'
    })
  }
  
  // Sequelize验证错误
  if (err.name === 'SequelizeValidationError') {
    return res.status(400).json({
      error: '数据验证失败',
      code: 'VALIDATION_ERROR',
      details: err.errors.map(e => ({
        field: e.path,
        message: e.message
      }))
    })
  }
  
  // 默认错误响应
  res.status(err.status || 500).json({
    error: err.message || '服务器内部错误',
    code: err.code || 'INTERNAL_ERROR',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  })
})

/**
 * 启动服务器
 */
async function startServer() {
  try {
    // 可选禁用数据库：设置环境变量 DISABLE_DB=true 可跳过连接与同步
    const disableDb = (
      String(process.env.DISABLE_DB || '').toLowerCase() === 'true' ||
      !process.env.DB_HOST
    )
    if (!disableDb) {
      try {
        await sequelize.authenticate()
        console.log('数据库连接成功')
      } catch (dbErr) {
        console.warn('数据库连接失败，继续启动仅限无数据库的功能:', dbErr?.message || dbErr)
      }
    } else {
      console.warn('已禁用数据库连接（DISABLE_DB=true），仅启动基础路由')
    }
    
    // 同步数据库模型（开发环境），如失败则跳过
    if (process.env.NODE_ENV !== 'production' && !disableDb) {
      try {
        await sequelize.sync({ alter: true })
        console.log('数据库模型同步完成')
      } catch (syncErr) {
        console.warn('数据库同步失败，跳过：', syncErr?.message || syncErr)
      }
    }
    
    // 启动HTTP服务器
    app.listen(PORT, () => {
      console.log(`🚀 服务器运行在端口 ${PORT}`)
      console.log(`📊 健康检查: http://localhost:${PORT}/health`)
      console.log(`🔧 环境: ${process.env.NODE_ENV || 'development'}`)
    })
    
  } catch (error) {
    console.error('启动服务器失败:', error)
    // 保持进程，方便后续修复
  }
}

// 优雅关闭
process.on('SIGTERM', async () => {
  console.log('收到SIGTERM信号，正在关闭服务器...')
  await sequelize.close()
  process.exit(0)
})

process.on('SIGINT', async () => {
  console.log('收到SIGINT信号，正在关闭服务器...')
  await sequelize.close()
  process.exit(0)
})

// 启动服务器
startServer()

export default app
