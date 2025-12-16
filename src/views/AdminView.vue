<template>
  <div class="min-h-screen bg-gray-50">
    <!-- 顶部导航栏 -->
    <nav class="bg-white shadow-sm border-b">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between items-center h-16">
          <div class="flex items-center space-x-4">
            <h1 class="text-xl font-semibold text-gray-900">零食安全管理系统</h1>
            <span class="text-sm text-green-600 bg-green-100 px-2 py-1 rounded-full">管理员</span>
          </div>
          <div class="flex items-center space-x-4">
            <span class="text-sm text-gray-600">{{ user?.username }}</span>
            <button 
              @click="logout" 
              class="text-sm text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md hover:bg-gray-100"
            >
              退出登录
            </button>
          </div>
        </div>
      </div>
    </nav>

    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <!-- 页面标题 -->
      <div class="mb-8">
        <h2 class="text-2xl font-bold text-gray-900">数据库管理后台</h2>
        <p class="mt-2 text-gray-600">管理用户、食品、知识库和系统设置</p>
      </div>

      <!-- 统计卡片 -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div class="bg-white rounded-lg shadow p-6">
          <div class="flex items-center">
            <div class="flex-shrink-0 bg-green-100 rounded-lg p-3">
              <UsersIcon class="h-6 w-6 text-green-600" />
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-600">总用户数</p>
              <p class="text-2xl font-semibold text-gray-900">{{ statistics.totalUsers || 0 }}</p>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-lg shadow p-6">
          <div class="flex items-center">
            <div class="flex-shrink-0 bg-blue-100 rounded-lg p-3">
              <CubeIcon class="h-6 w-6 text-blue-600" />
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-600">食品总数</p>
              <p class="text-2xl font-semibold text-gray-900">{{ statistics.totalFoods || 0 }}</p>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-lg shadow p-6">
          <div class="flex items-center">
            <div class="flex-shrink-0 bg-yellow-100 rounded-lg p-3">
              <BookOpenIcon class="h-6 w-6 text-yellow-600" />
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-600">知识库文章</p>
              <p class="text-2xl font-semibold text-gray-900">{{ statistics.totalArticles || 0 }}</p>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-lg shadow p-6">
          <div class="flex items-center">
            <div class="flex-shrink-0 bg-purple-100 rounded-lg p-3">
              <ChatIcon class="h-6 w-6 text-purple-600" />
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-600">今日新消息</p>
              <p class="text-2xl font-semibold text-gray-900">{{ statistics.todayMessages || 0 }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- 管理标签页 -->
      <div class="bg-white rounded-lg shadow">
        <div class="border-b border-gray-200">
          <nav class="-mb-px flex space-x-8 px-6">
            <button 
              @click="activeTab = 'users'" 
              :class="activeTab === 'users' ? 'border-green-500 text-green-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'"
              class="whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm"
            >
              用户管理
            </button>
            <button 
              @click="activeTab = 'foods'" 
              :class="activeTab === 'foods' ? 'border-green-500 text-green-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'"
              class="whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm"
            >
              食品管理
            </button>
            <button 
              @click="activeTab = 'knowledge'" 
              :class="activeTab === 'knowledge' ? 'border-green-500 text-green-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'"
              class="whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm"
            >
              知识库管理
            </button>
            <button 
              @click="activeTab = 'system'" 
              :class="activeTab === 'system' ? 'border-green-500 text-green-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'"
              class="whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm"
            >
              系统设置
            </button>
          </nav>
        </div>

        <!-- 标签页内容 -->
        <div class="p-6">
          <!-- 用户管理 -->
          <div v-if="activeTab === 'users'" class="space-y-6">
            <div class="flex justify-between items-center">
              <h3 class="text-lg font-medium text-gray-900">用户列表</h3>
              <div class="flex space-x-3">
                <input 
                  v-model="userSearch" 
                  type="text" 
                  placeholder="搜索用户..." 
                  class="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
                >
                <button 
                  @click="searchUsers" 
                  class="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  搜索
                </button>
              </div>
            </div>

            <div class="overflow-x-auto">
              <table class="min-w-full divide-y divide-gray-200">
                <thead class="bg-gray-50">
                  <tr>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">用户名</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">邮箱</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">角色</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">注册时间</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
                  </tr>
                </thead>
                <tbody class="bg-white divide-y divide-gray-200">
                  <tr v-for="user in users" :key="user.id">
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{ user.id }}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{{ user.username }}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ user.email }}</td>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <span :class="user.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-gray-100 text-gray-800'" class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full">
                        {{ user.role === 'admin' ? '管理员' : '用户' }}
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <span :class="user.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'" class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full">
                        {{ user.status === 'active' ? '活跃' : '禁用' }}
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ formatDate(user.createdAt) }}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                      <button @click="editUser(user)" class="text-blue-600 hover:text-blue-900">编辑</button>
                      <button @click="toggleUserStatus(user)" class="text-yellow-600 hover:text-yellow-900">
                        {{ user.status === 'active' ? '禁用' : '启用' }}
                      </button>
                      <button @click="deleteUser(user)" class="text-red-600 hover:text-red-900">删除</button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- 分页 -->
            <div class="flex justify-between items-center">
              <div class="text-sm text-gray-700">
                显示 {{ (userPage - 1) * userLimit + 1 }} 到 {{ Math.min(userPage * userLimit, userTotal) }} 条，共 {{ userTotal }} 条
              </div>
              <div class="flex space-x-2">
                <button 
                  @click="changeUserPage(userPage - 1)" 
                  :disabled="userPage <= 1"
                  class="px-3 py-1 border border-gray-300 rounded text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  上一页
                </button>
                <span class="px-3 py-1 text-sm">第 {{ userPage }} 页</span>
                <button 
                  @click="changeUserPage(userPage + 1)" 
                  :disabled="userPage >= userTotalPages"
                  class="px-3 py-1 border border-gray-300 rounded text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  下一页
                </button>
              </div>
            </div>
          </div>

          <!-- 食品管理 -->
          <div v-if="activeTab === 'foods'" class="space-y-6">
            <div class="flex justify-between items-center">
              <h3 class="text-lg font-medium text-gray-900">食品列表</h3>
              <div class="flex space-x-3">
                <input 
                  v-model="foodSearch" 
                  type="text" 
                  placeholder="搜索食品..." 
                  class="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
                >
                <button 
                  @click="searchFoods" 
                  class="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  搜索
                </button>
                <button 
                  @click="showAddFoodModal = true" 
                  class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  添加食品
                </button>
              </div>
            </div>

            <div class="overflow-x-auto">
              <table class="min-w-full divide-y divide-gray-200">
                <thead class="bg-gray-50">
                  <tr>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">名称</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">品牌</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">分类</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">安全评级</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">创建时间</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
                  </tr>
                </thead>
                <tbody class="bg-white divide-y divide-gray-200">
                  <tr v-for="food in foods" :key="food.id">
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{ food.id }}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{{ food.name }}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ food.brand }}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ food.category }}</td>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <span :class="getSafetyRatingClass(food.safetyRating)" class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full">
                        {{ food.safetyRating }}
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ formatDate(food.createdAt) }}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                      <button @click="editFood(food)" class="text-blue-600 hover:text-blue-900">编辑</button>
                      <button @click="deleteFood(food)" class="text-red-600 hover:text-red-900">删除</button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- 分页 -->
            <div class="flex justify-between items-center">
              <div class="text-sm text-gray-700">
                显示 {{ (foodPage - 1) * foodLimit + 1 }} 到 {{ Math.min(foodPage * foodLimit, foodTotal) }} 条，共 {{ foodTotal }} 条
              </div>
              <div class="flex space-x-2">
                <button 
                  @click="changeFoodPage(foodPage - 1)" 
                  :disabled="foodPage <= 1"
                  class="px-3 py-1 border border-gray-300 rounded text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  上一页
                </button>
                <span class="px-3 py-1 text-sm">第 {{ foodPage }} 页</span>
                <button 
                  @click="changeFoodPage(foodPage + 1)" 
                  :disabled="foodPage >= foodTotalPages"
                  class="px-3 py-1 border border-gray-300 rounded text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  下一页
                </button>
              </div>
            </div>
          </div>

          <!-- 知识库管理 -->
          <div v-if="activeTab === 'knowledge'" class="space-y-6">
            <div class="flex justify-between items-center">
              <h3 class="text-lg font-medium text-gray-900">知识库文章</h3>
              <div class="flex space-x-3">
                <input 
                  v-model="knowledgeSearch" 
                  type="text" 
                  placeholder="搜索文章..." 
                  class="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
                >
                <button 
                  @click="searchKnowledge" 
                  class="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  搜索
                </button>
                <button 
                  @click="showAddKnowledgeModal = true" 
                  class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  添加文章
                </button>
              </div>
            </div>

            <div class="overflow-x-auto">
              <table class="min-w-full divide-y divide-gray-200">
                <thead class="bg-gray-50">
                  <tr>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">标题</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">分类</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">浏览量</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">创建时间</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
                  </tr>
                </thead>
                <tbody class="bg-white divide-y divide-gray-200">
                  <tr v-for="article in knowledge" :key="article.id">
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{ article.id }}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 max-w-xs truncate">{{ article.title }}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ article.category }}</td>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <span :class="getArticleStatusClass(article.status)" class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full">
                        {{ getArticleStatusText(article.status) }}
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ article.viewCount }}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ formatDate(article.createdAt) }}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                      <button @click="editKnowledge(article)" class="text-blue-600 hover:text-blue-900">编辑</button>
                      <button @click="toggleArticleStatus(article)" class="text-yellow-600 hover:text-yellow-900">
                        {{ article.status === 'published' ? '下架' : '发布' }}
                      </button>
                      <button @click="deleteKnowledge(article)" class="text-red-600 hover:text-red-900">删除</button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- 分页 -->
            <div class="flex justify-between items-center">
              <div class="text-sm text-gray-700">
                显示 {{ (knowledgePage - 1) * knowledgeLimit + 1 }} 到 {{ Math.min(knowledgePage * knowledgeLimit, knowledgeTotal) }} 条，共 {{ knowledgeTotal }} 条
              </div>
              <div class="flex space-x-2">
                <button 
                  @click="changeKnowledgePage(knowledgePage - 1)" 
                  :disabled="knowledgePage <= 1"
                  class="px-3 py-1 border border-gray-300 rounded text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  上一页
                </button>
                <span class="px-3 py-1 text-sm">第 {{ knowledgePage }} 页</span>
                <button 
                  @click="changeKnowledgePage(knowledgePage + 1)" 
                  :disabled="knowledgePage >= knowledgeTotalPages"
                  class="px-3 py-1 border border-gray-300 rounded text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  下一页
                </button>
              </div>
            </div>
          </div>

          <!-- 系统设置 -->
          <div v-if="activeTab === 'system'" class="space-y-6">
            <h3 class="text-lg font-medium text-gray-900">系统设置</h3>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div class="bg-gray-50 rounded-lg p-6">
                <h4 class="text-md font-medium text-gray-900 mb-4">数据库状态</h4>
                <div class="space-y-3">
                  <div class="flex justify-between">
                    <span class="text-sm text-gray-600">数据库连接:</span>
                    <span class="text-sm text-green-600">正常</span>
                  </div>
                  <div class="flex justify-between">
                    <span class="text-sm text-gray-600">最后备份:</span>
                    <span class="text-sm text-gray-900">{{ formatDate(systemStatus.lastBackup) }}</span>
                  </div>
                  <div class="flex justify-between">
                    <span class="text-sm text-gray-600">系统运行时间:</span>
                    <span class="text-sm text-gray-900">{{ systemStatus.uptime }}</span>
                  </div>
                </div>
              </div>

              <div class="bg-gray-50 rounded-lg p-6">
                <h4 class="text-md font-medium text-gray-900 mb-4">API状态</h4>
                <div class="space-y-3">
                  <div class="flex justify-between">
                    <span class="text-sm text-gray-600">认证服务:</span>
                    <span class="text-sm text-green-600">正常</span>
                  </div>
                  <div class="flex justify-between">
                    <span class="text-sm text-gray-600">AI聊天服务:</span>
                    <span class="text-sm text-green-600">正常</span>
                  </div>
                  <div class="flex justify-between">
                    <span class="text-sm text-gray-600">文件服务:</span>
                    <span class="text-sm text-green-600">正常</span>
                  </div>
                </div>
              </div>
            </div>

            <div class="bg-gray-50 rounded-lg p-6">
              <h4 class="text-md font-medium text-gray-900 mb-4">维护操作</h4>
              <div class="flex space-x-4">
                <button 
                  @click="backupDatabase" 
                  class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  备份数据库
                </button>
                <button 
                  @click="clearCache" 
                  class="px-4 py-2 bg-yellow-600 text-white rounded-md hover:bg-yellow-700 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                >
                  清理缓存
                </button>
                <button 
                  @click="restartSystem" 
                  class="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500"
                >
                  重启系统
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { UsersIcon, CubeIcon, BookOpenIcon, ChatIcon } from '@heroicons/vue/24/outline'

const router = useRouter()
const userStore = useUserStore()

// 用户状态
const user = ref(userStore.user)

// 活动标签页
const activeTab = ref('users')

// 统计数据
const statistics = ref({
  totalUsers: 0,
  totalFoods: 0,
  totalArticles: 0,
  todayMessages: 0
})

// 系统状态
const systemStatus = ref({
  lastBackup: new Date(),
  uptime: '7天 12小时'
})

// 用户管理数据
const users = ref([])
const userSearch = ref('')
const userPage = ref(1)
const userLimit = ref(10)
const userTotal = ref(0)
const userTotalPages = ref(1)

// 食品管理数据
const foods = ref([])
const foodSearch = ref('')
const foodPage = ref(1)
const foodLimit = ref(10)
const foodTotal = ref(0)
const foodTotalPages = ref(1)

// 知识库管理数据
const knowledge = ref([])
const knowledgeSearch = ref('')
const knowledgePage = ref(1)
const knowledgeLimit = ref(10)
const knowledgeTotal = ref(0)
const knowledgeTotalPages = ref(1)

// 模态框状态
const showAddFoodModal = ref(false)
const showAddKnowledgeModal = ref(false)

// 退出登录
const logout = () => {
  userStore.logout()
  router.push('/login')
}

// 格式化日期
const formatDate = (dateString) => {
  if (!dateString) return '-'
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN') + ' ' + date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
}

// 获取安全评级样式
const getSafetyRatingClass = (rating) => {
  switch (rating) {
    case '安全':
      return 'bg-green-100 text-green-800'
    case '警告':
      return 'bg-yellow-100 text-yellow-800'
    case '危险':
      return 'bg-red-100 text-red-800'
    default:
      return 'bg-gray-100 text-gray-800'
  }
}

// 获取文章状态样式
const getArticleStatusClass = (status) => {
  switch (status) {
    case 'published':
      return 'bg-green-100 text-green-800'
    case 'draft':
      return 'bg-gray-100 text-gray-800'
    case 'archived':
      return 'bg-red-100 text-red-800'
    default:
      return 'bg-gray-100 text-gray-800'
  }
}

// 获取文章状态文本
const getArticleStatusText = (status) => {
  switch (status) {
    case 'published':
      return '已发布'
    case 'draft':
      return '草稿'
    case 'archived':
      return '已归档'
    default:
      return status
  }
}

// 获取统计数据
const fetchStatistics = async () => {
  try {
    // 这里应该调用实际的API
    // 现在使用模拟数据
    statistics.value = {
      totalUsers: 156,
      totalFoods: 234,
      totalArticles: 89,
      todayMessages: 45
    }
  } catch (error) {
    console.error('获取统计数据失败:', error)
  }
}

// 获取用户列表
const fetchUsers = async () => {
  try {
    // 模拟数据
    users.value = [
      {
        id: 1,
        username: 'admin',
        email: 'admin@example.com',
        role: 'admin',
        status: 'active',
        createdAt: '2024-01-01T00:00:00Z'
      },
      {
        id: 2,
        username: 'user1',
        email: 'user1@example.com',
        role: 'user',
        status: 'active',
        createdAt: '2024-01-02T00:00:00Z'
      }
    ]
    userTotal.value = 2
    userTotalPages.value = 1
  } catch (error) {
    console.error('获取用户列表失败:', error)
  }
}

// 获取食品列表
const fetchFoods = async () => {
  try {
    // 模拟数据
    foods.value = [
      {
        id: 1,
        name: '健康坚果混合装',
        brand: '自然之选',
        category: '零食',
        safetyRating: '安全',
        createdAt: '2024-01-01T00:00:00Z'
      },
      {
        id: 2,
        name: '全麦饼干',
        brand: '麦香园',
        category: '烘焙食品',
        safetyRating: '安全',
        createdAt: '2024-01-02T00:00:00Z'
      }
    ]
    foodTotal.value = 2
    foodTotalPages.value = 1
  } catch (error) {
    console.error('获取食品列表失败:', error)
  }
}

// 获取知识库文章列表
const fetchKnowledge = async () => {
  try {
    // 模拟数据
    knowledge.value = [
      {
        id: 1,
        title: '孕妇零食安全指南',
        category: '特殊人群',
        status: 'published',
        viewCount: 1250,
        createdAt: '2024-01-01T00:00:00Z'
      },
      {
        id: 2,
        title: '儿童健康零食推荐',
        category: '特殊人群',
        status: 'published',
        viewCount: 980,
        createdAt: '2024-01-02T00:00:00Z'
      }
    ]
    knowledgeTotal.value = 2
    knowledgeTotalPages.value = 1
  } catch (error) {
    console.error('获取知识库文章列表失败:', error)
  }
}

// 搜索用户
const searchUsers = () => {
  userPage.value = 1
  fetchUsers()
}

// 搜索食品
const searchFoods = () => {
  foodPage.value = 1
  fetchFoods()
}

// 搜索知识库文章
const searchKnowledge = () => {
  knowledgePage.value = 1
  fetchKnowledge()
}

// 切换用户页码
const changeUserPage = (page) => {
  if (page >= 1 && page <= userTotalPages.value) {
    userPage.value = page
    fetchUsers()
  }
}

// 切换食品页码
const changeFoodPage = (page) => {
  if (page >= 1 && page <= foodTotalPages.value) {
    foodPage.value = page
    fetchFoods()
  }
}

// 切换知识库文章页码
const changeKnowledgePage = (page) => {
  if (page >= 1 && page <= knowledgeTotalPages.value) {
    knowledgePage.value = page
    fetchKnowledge()
  }
}

// 编辑用户
const editUser = (user) => {
  console.log('编辑用户:', user)
  // 这里应该打开编辑模态框
}

// 切换用户状态
const toggleUserStatus = (user) => {
  console.log('切换用户状态:', user)
  // 这里应该调用API切换用户状态
}

// 删除用户
const deleteUser = (user) => {
  if (confirm(`确定要删除用户 "${user.username}" 吗？`)) {
    console.log('删除用户:', user)
    // 这里应该调用API删除用户
  }
}

// 编辑食品
const editFood = (food) => {
  console.log('编辑食品:', food)
  // 这里应该打开编辑模态框
}

// 删除食品
const deleteFood = (food) => {
  if (confirm(`确定要删除食品 "${food.name}" 吗？`)) {
    console.log('删除食品:', food)
    // 这里应该调用API删除食品
  }
}

// 编辑知识库文章
const editKnowledge = (article) => {
  console.log('编辑文章:', article)
  // 这里应该打开编辑模态框
}

// 切换文章状态
const toggleArticleStatus = (article) => {
  console.log('切换文章状态:', article)
  // 这里应该调用API切换文章状态
}

// 删除知识库文章
const deleteKnowledge = (article) => {
  if (confirm(`确定要删除文章 "${article.title}" 吗？`)) {
    console.log('删除文章:', article)
    // 这里应该调用API删除文章
  }
}

// 备份数据库
const backupDatabase = () => {
  if (confirm('确定要备份数据库吗？')) {
    console.log('备份数据库')
    // 这里应该调用API备份数据库
  }
}

// 清理缓存
const clearCache = () => {
  if (confirm('确定要清理缓存吗？')) {
    console.log('清理缓存')
    // 这里应该调用API清理缓存
  }
}

// 重启系统
const restartSystem = () => {
  if (confirm('确定要重启系统吗？这将导致短暂的服务中断。')) {
    console.log('重启系统')
    // 这里应该调用API重启系统
  }
}

// 初始化
onMounted(() => {
  // 检查管理员权限
  if (!userStore.isLoggedIn || userStore.user?.role !== 'admin') {
    router.push('/')
    return
  }

  fetchStatistics()
  fetchUsers()
  fetchFoods()
  fetchKnowledge()
})
</script>