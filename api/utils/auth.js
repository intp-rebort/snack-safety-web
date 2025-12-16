import jwt from 'jsonwebtoken'
import { User } from '../models/index.js'

/**
 * 生成JWT令牌
 * @param {Object} payload - 载荷数据
 * @returns {string} JWT令牌
 */
export function generateToken(payload) {
  return jwt.sign(payload, process.env.JWT_SECRET || 'your-secret-key', {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  })
}

/**
 * 验证JWT令牌
 * @param {string} token - JWT令牌
 * @returns {Object} 解码后的载荷
 */
export function verifyToken(token) {
  return jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key')
}

/**
 * 认证中间件
 * 验证请求中的JWT令牌
 */
export async function authenticateToken(req, res, next) {
  try {
    const authHeader = req.headers['authorization']
    const token = authHeader && authHeader.split(' ')[1]

    if (!token) {
      return res.status(401).json({
        error: '未提供认证令牌',
        code: 'NO_TOKEN'
      })
    }

    const decoded = verifyToken(token)
    const user = await User.findByPk(decoded.userId)

    if (!user || !user.isActive) {
      return res.status(401).json({
        error: '用户不存在或已被禁用',
        code: 'USER_NOT_FOUND'
      })
    }

    req.user = user
    next()
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        error: '认证令牌已过期',
        code: 'TOKEN_EXPIRED'
      })
    }
    
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        error: '无效的认证令牌',
        code: 'INVALID_TOKEN'
      })
    }

    console.error('认证错误:', error)
    return res.status(401).json({
      error: '认证失败',
      code: 'AUTH_FAILED'
    })
  }
}

/**
 * 可选认证中间件
 * 如果提供了令牌则验证，不强制要求
 */
export async function optionalAuthenticate(req, res, next) {
  try {
    const authHeader = req.headers['authorization']
    const token = authHeader && authHeader.split(' ')[1]

    if (token) {
      const decoded = verifyToken(token)
      const user = await User.findByPk(decoded.userId)
      
      if (user && user.isActive) {
        req.user = user
      }
    }
    
    next()
  } catch (error) {
    // 令牌验证失败时继续，不中断请求
    next()
  }
}

/**
 * 生成刷新令牌
 * @param {Object} payload - 载荷数据
 * @returns {string} 刷新令牌
 */
export function generateRefreshToken(payload) {
  return jwt.sign(payload, process.env.JWT_REFRESH_SECRET || 'your-refresh-secret', {
    expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d'
  })
}

/**
 * 验证刷新令牌
 * @param {string} token - 刷新令牌
 * @returns {Object} 解码后的载荷
 */
export function verifyRefreshToken(token) {
  return jwt.verify(token, process.env.JWT_REFRESH_SECRET || 'your-refresh-secret')
}