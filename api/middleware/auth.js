import jwt from 'jsonwebtoken'

/**
 * JWT认证中间件
 * 验证请求头中的 Bearer Token 并解析用户信息
 * @param {import('express').Request} req 请求对象
 * @param {import('express').Response} res 响应对象
 * @param {import('express').NextFunction} next 下一步
 */
export function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization']
  const token = authHeader && authHeader.split(' ')[1]

  if (!token) {
    return res.status(401).json({ error: '缺少认证令牌', code: 'NO_TOKEN' })
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key')
    req.user = decoded
    next()
  } catch (err) {
    return res.status(401).json({ error: '无效或过期的令牌', code: 'INVALID_TOKEN' })
  }
}

/**
 * 角色校验中间件
 * @param {('admin'|'user')} role 允许的角色
 * @returns {import('express').RequestHandler}
 */
export function requireRole(role) {
  return (req, res, next) => {
    if (!req.user || req.user.role !== role) {
      return res.status(403).json({ error: '权限不足', code: 'FORBIDDEN' })
    }
    next()
  }
}
