// Node v18+ 内置 fetch 可用
const BASE = process.env.BASE_URL || 'http://localhost:3000/api'

async function post(path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  })
  const data = await res.json().catch(() => ({}))
  return { status: res.status, data }
}

async function run() {
  console.log('开始认证接口测试 (禁库模式预计使用测试账号)')

  // 1) 测试账号登录
  const loginAdmin = await post('/auth/login', { login: 'admin', password: '123456' })
  console.log('\n[登录 admin] status=', loginAdmin.status)
  console.log(JSON.stringify(loginAdmin.data, null, 2))

  // 2) 失败用例：错误密码
  const loginWrong = await post('/auth/login', { login: 'admin', password: 'wrong' })
  console.log('\n[登录 admin 错误密码] status=', loginWrong.status)
  console.log(JSON.stringify(loginWrong.data, null, 2))

  // 3) 模拟注册
  const reg = await post('/auth/register', { username: 'qauser', password: '123456' })
  console.log('\n[注册 qauser] status=', reg.status)
  console.log(JSON.stringify(reg.data, null, 2))

  // 4) 禁库模式下登录新注册用户（预计失败）
  const loginQa = await post('/auth/login', { login: 'qauser', password: '123456' })
  console.log('\n[登录 qauser] status=', loginQa.status)
  console.log(JSON.stringify(loginQa.data, null, 2))

  console.log('\n测试完成')
}

run().catch(err => {
  console.error('测试异常:', err)
  process.exit(1)
})

