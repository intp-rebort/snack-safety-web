import express from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { body, validationResult } from 'express-validator'
import models, { sequelize } from '../models/index.js'
import { authenticateToken } from '../middleware/auth.js'

const router = express.Router()
const { User } = models

/**
 * 生成JWT令牌
 * @param {Object} user 用户对象
 * @returns {{accessToken:string, refreshToken:string}} 令牌
 */
function generateTokens(user) {
  const accessToken = jwt.sign(
    { id: user.id, username: user.username, email: user.email, role: user.role || 'user' },
    process.env.JWT_SECRET || 'your-secret-key',
    { expiresIn: '1h' }
  )

  const refreshToken = jwt.sign(
    { id: user.id },
    process.env.JWT_REFRESH_SECRET || 'your-refresh-secret',
    { expiresIn: '7d' }
  )

  return { accessToken, refreshToken }
}

/**
 * 用户登录（支持禁用数据库的测试账号）
 * POST /api/auth/login
 */
router.post('/login', [
  body('login').notEmpty().withMessage('请输入用户名或邮箱'),
  body('password').notEmpty().withMessage('请输入密码')
], async (req, res) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, message: '输入验证失败', errors: errors.array() })
  }

  const { login, password } = req.body
  const disableDb = String(process.env.DISABLE_DB || '').toLowerCase() === 'true' || !process.env.DB_HOST

  try {
    if (disableDb) {
      const valid = [
        { username: 'admin', password: '123456', role: 'admin' },
        { username: 'user', password: '123456', role: 'user' }
      ]
      const found = valid.find(u => (u.username === login || `${u.username}@example.com` === login) && u.password === password)
      if (!found) return res.status(401).json({ success: false, message: '用户名或密码错误' })
      const fakeUser = { id: 1, username: found.username, email: `${found.username}@example.com`, role: found.role, isActive: true }
      const { accessToken, refreshToken } = generateTokens(fakeUser)
      return res.json({ success: true, message: '登录成功', data: { user: fakeUser, accessToken, refreshToken } })
    }

    const Sequelize = (await import('sequelize')).default
    const user = await User.findOne({
      where: {
        [Sequelize.Op.or]: [ { username: login }, { email: login } ]
      }
    })
    if (!user) return res.status(401).json({ success: false, message: '用户名或密码错误' })

    const ok = await bcrypt.compare(password, user.password)
    if (!ok) return res.status(401).json({ success: false, message: '用户名或密码错误' })
    if (user.isActive === false) return res.status(403).json({ success: false, message: '账户已被禁用，请联系管理员' })

    const { accessToken, refreshToken } = generateTokens(user)
    await user.update({ lastLoginAt: new Date(), refreshToken })
    res.json({ success: true, message: '登录成功', data: { user: user.toJSON(), accessToken, refreshToken } })
  } catch (err) {
    res.status(500).json({ success: false, message: '登录失败，请稍后重试', error: process.env.NODE_ENV === 'development' ? err.message : undefined })
  }
})

/**
 * 用户注册（禁用数据库时返回模拟成功）
 * POST /api/auth/register
 */
router.post('/register', [
  body('username').isLength({ min: 3, max: 20 }).withMessage('用户名长度必须在3-20个字符之间'),
  body('password').isLength({ min: 6 }).withMessage('密码长度至少为6个字符')
], async (req, res) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, message: '输入验证失败', errors: errors.array() })
  }
  const { username, email, password } = req.body
  const disableDb = String(process.env.DISABLE_DB || '').toLowerCase() === 'true' || !process.env.DB_HOST
  try {
    if (disableDb) {
      return res.status(201).json({ success: true, message: '注册成功（模拟）', data: { user: { username, email, isActive: true } } })
    }
    const salt = await bcrypt.genSalt(10)
    const hashed = await bcrypt.hash(password, salt)
    const user = await User.create({ username, email, password: hashed, isActive: true, role: 'user' })
    const { accessToken, refreshToken } = generateTokens(user)
    await user.update({ refreshToken })
    res.status(201).json({ success: true, message: '注册成功', data: { user: user.toJSON(), accessToken, refreshToken } })
  } catch (err) {
    res.status(500).json({ success: false, message: '注册失败，请稍后重试', error: process.env.NODE_ENV === 'development' ? err.message : undefined })
  }
})

/**
 * 获取当前用户信息
 * GET /api/auth/me
 */
router.get('/me', authenticateToken, async (req, res) => {
  const disableDb = String(process.env.DISABLE_DB || '').toLowerCase() === 'true' || !process.env.DB_HOST
  try {
    if (disableDb) {
      return res.json({ success: true, data: { user: { id: 1, username: req.user.username || 'user', email: 'user@example.com' } } })
    }
    const user = await User.findByPk(req.user.id, { attributes: { exclude: ['password', 'refreshToken'] } })
    if (!user) return res.status(404).json({ success: false, message: '用户不存在' })
    res.json({ success: true, data: { user: user.toJSON() } })
  } catch (err) {
    res.status(500).json({ success: false, message: '获取用户信息失败', error: process.env.NODE_ENV === 'development' ? err.message : undefined })
  }
})

export default router
