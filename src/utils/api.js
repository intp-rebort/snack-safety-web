/**
 * 简易HTTP客户端
 * 基于 fetch 实现，提供 get/post 方法
 * 使用环境变量 `VITE_API_BASE` 配置后端基础地址
 */
const BASE_URL = import.meta.env.VITE_API_BASE || 'http://localhost:3000'

/**
 * 组合完整请求URL
 * @param {string} path 请求路径（如：/admin/stats）
 * @returns {string} 完整URL
 */
function url(path) {
  const prefix = '/api'
  return `${BASE_URL}${prefix}${path}`
}

/**
 * 处理响应为JSON
 * @param {Response} res fetch响应
 * @returns {Promise<any>} JSON结果
 */
async function toJSON(res) {
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const message = data?.message || data?.error || `HTTP ${res.status}`
    throw new Error(message)
  }
  return { data }
}

/**
 * 发送GET请求
 * @param {string} path 路径
 * @param {object} options 可选参数（如：{ params }）
 */
async function get(path, options = {}) {
  const { params } = options
  let full = url(path)
  if (params && typeof params === 'object') {
    const qs = new URLSearchParams(params).toString()
    full = qs ? `${full}?${qs}` : full
  }

  const res = await fetch(full, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' }
  })
  return toJSON(res)
}

/**
 * 发送POST请求
 * @param {string} path 路径
 * @param {object} body 请求体
 */
async function post(path, body = {}) {
  const res = await fetch(url(path), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  })
  return toJSON(res)
}

export default { get, post }

