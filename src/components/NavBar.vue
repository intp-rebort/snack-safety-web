<script setup>
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { useRouter } from 'vue-router'

const isOpen = ref(false)
const userStore = useUserStore()
const router = useRouter()

const navigation = [
  { name: '首页', href: '/' },
  { name: '查成分', href: '/check' },
  { name: '搜零食', href: '/search' },
  { name: '问助手', href: '/chat' },
  { name: '我的', href: '/profile', requiresAuth: true },
]

/**
 * 用户登出
 */
function handleLogout() {
  userStore.logout()
  router.push('/')
  isOpen.value = false
}

/**
 * 跳转到登录页
 */
function goToLogin() {
  router.push('/login')
  isOpen.value = false
}
</script>

<template>
  <nav class="bg-green-600 shadow-lg sticky top-0 z-50">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex items-center justify-between h-16">
        <div class="flex items-center">
          <div class="flex-shrink-0 cursor-pointer" @click="$router.push('/')">
            <span class="text-white text-xl font-bold flex items-center gap-2">
              <span>🛡️</span> 零食小卫士
            </span>
          </div>
          <div class="hidden md:block">
            <div class="ml-10 flex items-baseline space-x-4">
              <RouterLink 
                v-for="item in navigation" 
                :key="item.name" 
                :to="item.href"
                v-show="!item.requiresAuth || userStore.isLoggedIn"
                active-class="bg-green-700 text-white"
                class="text-green-100 hover:bg-green-500 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors"
              >
                {{ item.name }}
              </RouterLink>
            </div>
          </div>
        </div>
        
        <!-- 用户操作区域 -->
        <div class="hidden md:flex items-center space-x-4">
          <div v-if="userStore.isLoggedIn" class="flex items-center space-x-3">
            <span class="text-green-100 text-sm">欢迎，{{ userStore.user?.username }}</span>
            <button
              @click="handleLogout"
              class="text-green-100 hover:text-white hover:bg-green-500 px-3 py-1 rounded-md text-sm font-medium transition-colors"
            >
              退出
            </button>
          </div>
          <div v-else class="flex items-center space-x-3">
            <RouterLink
              to="/login"
              class="text-green-100 hover:text-white hover:bg-green-500 px-3 py-1 rounded-md text-sm font-medium transition-colors"
            >
              登录
            </RouterLink>
          </div>
        </div>
        
        <div class="-mr-2 flex md:hidden">
          <button @click="isOpen = !isOpen" type="button" class="bg-green-600 inline-flex items-center justify-center p-2 rounded-md text-green-100 hover:text-white hover:bg-green-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-green-600 focus:ring-white">
            <span class="sr-only">Open main menu</span>
            <!-- Menu Icon -->
            <svg v-if="!isOpen" class="block h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
            <!-- Close Icon -->
            <svg v-else class="block h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
    </div>

    <!-- Mobile menu -->
    <div v-show="isOpen" class="md:hidden">
      <div class="px-2 pt-2 pb-3 space-y-1 sm:px-3">
        <RouterLink 
          v-for="item in navigation" 
          :key="item.name" 
          :to="item.href"
          v-show="!item.requiresAuth || userStore.isLoggedIn"
          active-class="bg-green-700 text-white"
          class="text-green-100 hover:bg-green-500 hover:text-white block px-3 py-2 rounded-md text-base font-medium"
          @click="isOpen = false"
        >
          {{ item.name }}
        </RouterLink>
        
        <!-- 移动端用户操作 -->
        <div class="border-t border-green-500 pt-3 mt-3">
          <div v-if="userStore.isLoggedIn" class="space-y-1">
            <div class="text-green-100 px-3 py-2 text-sm">
              欢迎，{{ userStore.user?.username }}
            </div>
            <button
              @click="handleLogout"
              class="text-green-100 hover:text-white hover:bg-green-500 block px-3 py-2 rounded-md text-base font-medium w-full text-left"
            >
              退出登录
            </button>
          </div>
          <div v-else class="space-y-1">
            <RouterLink
              to="/login"
              @click="isOpen = false"
              class="text-green-100 hover:text-white hover:bg-green-500 block px-3 py-2 rounded-md text-base font-medium"
            >
              登录
            </RouterLink>
          </div>
        </div>
      </div>
    </div>
  </nav>
</template>