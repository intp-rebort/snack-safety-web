<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import api from '@/utils/api'

const router = useRouter()
const userStore = useUserStore()

const loginForm = ref({
  username: '',
  password: ''
})

const registerForm = ref({
  username: '',
  password: '',
  confirmPassword: ''
})

const forgotForm = ref({
  email: ''
})

const activeTab = ref('login')
const loading = ref(false)
const message = ref('')
const messageType = ref('')

/**
 * 处理用户登录
 * 验证用户名和密码，成功后跳转到主页
 */
/**
 * 调用后端登录API
 */
async function handleLogin() {
  if (!loginForm.value.username || !loginForm.value.password) {
    showMessage('请输入用户名和密码', 'error')
    return
  }

  loading.value = true
  try {
    const resp = await api.post('/auth/login', {
      login: loginForm.value.username,
      password: loginForm.value.password
    })
    const { user, accessToken } = resp.data.data || {}
    if (!user || !accessToken) {
      throw new Error('登录响应异常')
    }
    userStore.login(user.username, accessToken)
    showMessage('登录成功！', 'success')
    setTimeout(() => router.push('/'), 800)
  } catch (error) {
    showMessage(error.message || '用户名或密码错误', 'error')
  } finally {
    loading.value = false
  }
}

/**
 * 处理用户注册
 * 验证输入信息并创建新用户
 */
async function handleRegister() {
  if (!registerForm.value.username || !registerForm.value.password) {
    showMessage('请填写完整信息', 'error')
    return
  }

  if (registerForm.value.password !== registerForm.value.confirmPassword) {
    showMessage('两次输入的密码不一致', 'error')
    return
  }

  if (registerForm.value.password.length < 6) {
    showMessage('密码长度至少6位', 'error')
    return
  }

  loading.value = true
  try {
    const resp = await api.post('/auth/register', {
      username: registerForm.value.username,
      password: registerForm.value.password
    })
    if (resp.data?.success) {
      showMessage('注册成功！请登录', 'success')
      activeTab.value = 'login'
      registerForm.value = { username: '', password: '', confirmPassword: '' }
    } else {
      throw new Error(resp.data?.message || '注册失败')
    }
  } catch (error) {
    showMessage(error.message, 'error')
  } finally {
    loading.value = false
  }
}

/**
 * 处理忘记密码
 * 发送重置密码邮件
 */
async function handleForgotPassword() {
  if (!forgotForm.value.email) {
    showMessage('请输入邮箱地址', 'error')
    return
  }

  loading.value = true
  try {
    // 模拟发送重置邮件
    await simulatePasswordReset(forgotForm.value.email)
    
    showMessage('重置密码邮件已发送！', 'success')
    forgotForm.value.email = ''
    activeTab.value = 'login'
  } catch (error) {
    showMessage(error.message, 'error')
  } finally {
    loading.value = false
  }
}

/**
 * 显示消息提示
 * @param {string} msg - 消息内容
 * @param {string} type - 消息类型 (success/error)
 */
function showMessage(msg, type) {
  message.value = msg
  messageType.value = type
  setTimeout(() => {
    message.value = ''
    messageType.value = ''
  }, 3000)
}

/**
 * 模拟登录API调用
 * @param {string} username - 用户名
 * @param {string} password - 密码
 * @returns {Promise}
 */
function simulateLogin(username, password) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      // 模拟验证逻辑
      const validUsers = [
        { username: 'admin', password: '123456' },
        { username: 'user', password: '123456' }
      ]
      
      const user = validUsers.find(u => u.username === username && u.password === password)
      
      if (user) {
        resolve({ username, token: 'mock-jwt-token' })
      } else {
        reject(new Error('用户名或密码错误'))
      }
    }, 800)
  })
}

/**
 * 模拟注册API调用
 * @param {string} username - 用户名
 * @param {string} password - 密码
 * @returns {Promise}
 */
function simulateRegister(username, password) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      // 模拟用户名已存在检查
      const existingUsers = ['admin', 'user', 'test']
      if (existingUsers.includes(username)) {
        reject(new Error('用户名已存在'))
      } else {
        resolve({ username, message: '注册成功' })
      }
    }, 1000)
  })
}

/**
 * 模拟密码重置API调用
 * @param {string} email - 邮箱地址
 * @returns {Promise}
 */
function simulatePasswordReset(email) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      // 简单的邮箱格式验证
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(email)) {
        reject(new Error('邮箱格式不正确'))
      } else {
        resolve({ message: '重置邮件已发送' })
      }
    }, 1200)
  })
}
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-green-50 to-green-100 flex items-center justify-center px-4">
    <div class="max-w-md w-full">
      <!-- Logo和品牌 -->
      <div class="text-center mb-8">
        <div class="inline-flex items-center justify-center w-16 h-16 bg-green-500 rounded-full mb-4">
          <span class="text-2xl text-white">🛡️</span>
        </div>
        <h1 class="text-3xl font-bold text-green-800 mb-2">零食安全小卫士</h1>
        <p class="text-green-600">守护您的零食安全</p>
      </div>

      <!-- 消息提示 -->
      <div v-if="message" :class="[
        'mb-4 p-3 rounded-lg text-sm',
        messageType === 'success' ? 'bg-green-100 text-green-800 border border-green-200' : 'bg-red-100 text-red-800 border border-red-200'
      ]">
        {{ message }}
      </div>

      <!-- 标签页导航 -->
      <div class="bg-white rounded-xl shadow-lg overflow-hidden">
        <div class="flex border-b border-gray-200">
          <button
            @click="activeTab = 'login'"
            :class="[
              'flex-1 py-3 px-4 text-sm font-medium transition-colors',
              activeTab === 'login' 
                ? 'text-green-600 border-b-2 border-green-600 bg-green-50' 
                : 'text-gray-500 hover:text-gray-700'
            ]"
          >
            登录
          </button>
          <button
            @click="activeTab = 'register'"
            :class="[
              'flex-1 py-3 px-4 text-sm font-medium transition-colors',
              activeTab === 'register' 
                ? 'text-green-600 border-b-2 border-green-600 bg-green-50' 
                : 'text-gray-500 hover:text-gray-700'
            ]"
          >
            注册
          </button>
          <button
            @click="activeTab = 'forgot'"
            :class="[
              'flex-1 py-3 px-4 text-sm font-medium transition-colors',
              activeTab === 'forgot' 
                ? 'text-green-600 border-b-2 border-green-600 bg-green-50' 
                : 'text-gray-500 hover:text-gray-700'
            ]"
          >
            忘记密码
          </button>
        </div>

        <!-- 登录表单 -->
        <div v-if="activeTab === 'login'" class="p-6">
          <form @submit.prevent="handleLogin" class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">用户名</label>
              <input
                v-model="loginForm.username"
                type="text"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 transition-colors"
                placeholder="请输入用户名"
                :disabled="loading"
              >
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">密码</label>
              <input
                v-model="loginForm.password"
                type="password"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 transition-colors"
                placeholder="请输入密码"
                :disabled="loading"
              >
            </div>
            <button
              type="submit"
              :disabled="loading"
              class="w-full bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-medium"
            >
              {{ loading ? '登录中...' : '登录' }}
            </button>
          </form>
          <p class="text-xs text-gray-500 mt-4 text-center">
            测试账号：admin/123456 或 user/123456
          </p>
        </div>

        <!-- 注册表单 -->
        <div v-if="activeTab === 'register'" class="p-6">
          <form @submit.prevent="handleRegister" class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">用户名</label>
              <input
                v-model="registerForm.username"
                type="text"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 transition-colors"
                placeholder="请输入用户名"
                :disabled="loading"
              >
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">密码</label>
              <input
                v-model="registerForm.password"
                type="password"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 transition-colors"
                placeholder="至少6位密码"
                :disabled="loading"
              >
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">确认密码</label>
              <input
                v-model="registerForm.confirmPassword"
                type="password"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 transition-colors"
                placeholder="请再次输入密码"
                :disabled="loading"
              >
            </div>
            <button
              type="submit"
              :disabled="loading"
              class="w-full bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-medium"
            >
              {{ loading ? '注册中...' : '注册' }}
            </button>
          </form>
        </div>

        <!-- 忘记密码表单 -->
        <div v-if="activeTab === 'forgot'" class="p-6">
          <form @submit.prevent="handleForgotPassword" class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">邮箱地址</label>
              <input
                v-model="forgotForm.email"
                type="email"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 transition-colors"
                placeholder="请输入注册邮箱"
                :disabled="loading"
              >
            </div>
            <button
              type="submit"
              :disabled="loading"
              class="w-full bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-medium"
            >
              {{ loading ? '发送中...' : '发送重置邮件' }}
            </button>
          </form>
          <p class="text-xs text-gray-500 mt-4">
            我们将向您的邮箱发送密码重置链接。
          </p>
        </div>
      </div>

      <!-- 底部链接 -->
      <div class="text-center mt-6">
        <p class="text-sm text-gray-600">
          继续使用即表示您同意我们的
          <a href="#" class="text-green-600 hover:text-green-700 underline">服务条款</a>
          和
          <a href="#" class="text-green-600 hover:text-green-700 underline">隐私政策</a>
        </p>
      </div>
    </div>
  </div>
</template>
