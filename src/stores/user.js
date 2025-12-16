import { ref } from 'vue'
import { defineStore } from 'pinia'

export const useUserStore = defineStore('user', () => {
  const isLoggedIn = ref(false)
  const user = ref(null)
  const token = ref(null)
  const profile = ref({
    name: '小朋友',
    age: 10,
    weight: 30,
    allergies: [], // e.g., ['花生', '牛奶']
    conditions: [] // e.g., ['糖尿病']
  })

  /**
   * 用户登录
   * @param {string} username - 用户名
   * @param {string} userToken - JWT令牌
   */
  function login(username, userToken = 'mock-jwt-token') {
    isLoggedIn.value = true
    user.value = { username }
    token.value = userToken
    // 保存到localStorage
    localStorage.setItem('user', JSON.stringify({ username, token: userToken }))
  }

  /**
   * 用户登出
   */
  function logout() {
    isLoggedIn.value = false
    user.value = null
    token.value = null
    localStorage.removeItem('user')
  }

  /**
   * 从localStorage恢复用户状态
   */
  function restoreUser() {
    const savedUser = localStorage.getItem('user')
    if (savedUser) {
      try {
        const userData = JSON.parse(savedUser)
        isLoggedIn.value = true
        user.value = { username: userData.username }
        token.value = userData.token
      } catch (error) {
        console.error('恢复用户状态失败:', error)
        logout()
      }
    }
  }

  function updateProfile(newProfile) {
    profile.value = { ...profile.value, ...newProfile }
  }

  // 初始化时尝试恢复用户状态
  restoreUser()

  return { 
    isLoggedIn, 
    user, 
    token, 
    profile, 
    login, 
    logout, 
    updateProfile 
  }
})
