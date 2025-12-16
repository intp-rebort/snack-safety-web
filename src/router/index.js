import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/user'
import HomeView from '@/views/HomeView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/LoginView.vue')
    },
    {
      path: '/profile',
      name: 'profile',
      component: () => import('@/views/ProfileView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/check',
      name: 'check',
      component: () => import('@/views/IngredientInputView.vue')
    },
    {
      path: '/result',
      name: 'result',
      component: () => import('@/views/RiskResultView.vue')
    },
    {
      path: '/search',
      name: 'search',
      component: () => import('@/views/FoodSearchView.vue')
    },
    {
      path: '/chat',
      name: 'chat',
      component: () => import('@/views/AIChatView.vue')
    },
    {
      path: '/admin/database',
      name: 'admin-database',
      component: () => import('@/views/admin/Database.vue'),
      meta: { requiresAuth: true, requiresAdmin: true }
    }
  ]
})

/**
 * 路由守卫 - 检查用户认证状态和权限
 * 对于需要认证的页面，如果用户未登录则重定向到登录页
 * 对于需要管理员权限的页面，检查用户角色
 */
router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  
  if (to.meta.requiresAuth && !userStore.isLoggedIn) {
    next('/login')
  } else if (to.meta.requiresAdmin && userStore.user?.role !== 'admin') {
    next('/')
  } else {
    next()
  }
})

export default router
