<template>
  <div class="database-admin">
    <div class="container mx-auto px-4 py-8">
      <!-- 页面标题 -->
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-green-800 mb-2">数据库管理</h1>
        <p class="text-gray-600">管理和监控零食安全智能体数据库</p>
      </div>

      <!-- 统计概览 -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div class="bg-white rounded-lg shadow-md p-6 border border-green-100">
          <div class="flex items-center">
            <div class="bg-green-100 rounded-full p-3 mr-4">
              <Users class="w-6 h-6 text-green-600" />
            </div>
            <div>
              <h3 class="text-lg font-semibold text-gray-800">用户总数</h3>
              <p class="text-2xl font-bold text-green-600">{{ stats.users }}</p>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-lg shadow-md p-6 border border-green-100">
          <div class="flex items-center">
            <div class="bg-green-100 rounded-full p-3 mr-4">
              <Package class="w-6 h-6 text-green-600" />
            </div>
            <div>
              <h3 class="text-lg font-semibold text-gray-800">食品总数</h3>
              <p class="text-2xl font-bold text-green-600">{{ stats.foods }}</p>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-lg shadow-md p-6 border border-green-100">
          <div class="flex items-center">
            <div class="bg-green-100 rounded-full p-3 mr-4">
              <BookOpen class="w-6 h-6 text-green-600" />
            </div>
            <div>
              <h3 class="text-lg font-semibold text-gray-800">知识文章</h3>
              <p class="text-2xl font-bold text-green-600">{{ stats.knowledge }}</p>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-lg shadow-md p-6 border border-green-100">
          <div class="flex items-center">
            <div class="bg-green-100 rounded-full p-3 mr-4">
              <MessageSquare class="w-6 h-6 text-green-600" />
            </div>
            <div>
              <h3 class="text-lg font-semibold text-gray-800">聊天记录</h3>
              <p class="text-2xl font-bold text-green-600">{{ stats.chatMessages }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- 主要功能区域 -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- 左侧：表结构管理 -->
        <div class="lg:col-span-2">
          <div class="bg-white rounded-lg shadow-md mb-6">
            <div class="p-6 border-b border-gray-200">
              <h2 class="text-xl font-semibold text-gray-800">数据表管理</h2>
              <p class="text-gray-600">查看和管理数据库表结构</p>
            </div>
            <div class="p-6">
              <div class="overflow-x-auto">
                <table class="min-w-full divide-y divide-gray-200">
                  <thead class="bg-gray-50">
                    <tr>
                      <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        表名
                      </th>
                      <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        行数
                      </th>
                      <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        数据大小
                      </th>
                      <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        操作
                      </th>
                    </tr>
                  </thead>
                  <tbody class="bg-white divide-y divide-gray-200">
                    <tr v-for="table in tables" :key="table.tableName" class="hover:bg-gray-50">
                      <td class="px-6 py-4 whitespace-nowrap">
                        <div class="text-sm font-medium text-gray-900">{{ table.tableName }}</div>
                        <div class="text-sm text-gray-500">{{ table.tableComment }}</div>
                      </td>
                      <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {{ table.rowCount.toLocaleString() }}
                      </td>
                      <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {{ formatBytes(table.dataLength) }}
                      </td>
                      <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          @click="viewTableStructure(table.tableName)"
                          class="text-green-600 hover:text-green-900 mr-3"
                        >
                          查看结构
                        </button>
                        <button
                          @click="viewTableData(table.tableName)"
                          class="text-blue-600 hover:text-blue-900"
                        >
                          查看数据
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <!-- SQL查询工具 -->
          <div class="bg-white rounded-lg shadow-md">
            <div class="p-6 border-b border-gray-200">
              <h2 class="text-xl font-semibold text-gray-800">SQL查询工具</h2>
              <p class="text-gray-600">执行SQL查询（仅支持SELECT查询）</p>
            </div>
            <div class="p-6">
              <div class="mb-4">
                <textarea
                  v-model="sqlQuery"
                  rows="4"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="输入SQL查询语句，例如：SELECT * FROM users LIMIT 10"
                ></textarea>
              </div>
              <div class="flex justify-between items-center">
                <div class="text-sm text-gray-500">
                  ⚠️ 仅支持SELECT、SHOW、DESCRIBE查询
                </div>
                <button
                  @click="executeQuery"
                  :disabled="!sqlQuery.trim() || executingQuery"
                  class="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Loader v-if="executingQuery" class="w-4 h-4 inline mr-2 animate-spin" />
                  {{ executingQuery ? '执行中...' : '执行查询' }}
                </button>
              </div>

              <!-- 查询结果 -->
              <div v-if="queryResult" class="mt-6">
                <div class="flex justify-between items-center mb-2">
                  <h3 class="text-lg font-medium text-gray-800">查询结果</h3>
                  <span class="text-sm text-gray-600">{{ queryResult.length }} 行</span>
                </div>
                <div class="overflow-x-auto max-h-96 border border-gray-200 rounded-md">
                  <table class="min-w-full divide-y divide-gray-200">
                    <thead class="bg-gray-50 sticky top-0">
                      <tr>
                        <th
                          v-for="column in Object.keys(queryResult[0] || {})"
                          :key="column"
                          class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                        >
                          {{ column }}
                        </th>
                      </tr>
                    </thead>
                    <tbody class="bg-white divide-y divide-gray-200">
                      <tr v-for="(row, index) in queryResult" :key="index" class="hover:bg-gray-50">
                        <td
                          v-for="column in Object.keys(row)"
                          :key="column"
                          class="px-4 py-2 text-sm text-gray-900"
                        >
                          {{ formatCellValue(row[column]) }}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 右侧：系统信息和工具 -->
        <div class="space-y-6">
          <!-- 系统状态 -->
          <div class="bg-white rounded-lg shadow-md">
            <div class="p-6 border-b border-gray-200">
              <h2 class="text-xl font-semibold text-gray-800">系统状态</h2>
            </div>
            <div class="p-6">
              <div class="space-y-4">
                <div class="flex justify-between items-center">
                  <span class="text-sm text-gray-600">数据库连接</span>
                  <span
                    :class="systemHealth.checks.database.status === 'healthy' ? 'text-green-600' : 'text-red-600'"
                    class="text-sm font-medium"
                  >
                    {{ systemHealth.checks.database.status === 'healthy' ? '正常' : '异常' }}
                  </span>
                </div>
                <div class="flex justify-between items-center">
                  <span class="text-sm text-gray-600">响应时间</span>
                  <span class="text-sm text-gray-800">{{ systemHealth.checks.database.responseTime }}ms</span>
                </div>
                <div class="flex justify-between items-center">
                  <span class="text-sm text-gray-600">内存使用</span>
                  <span class="text-sm text-gray-800">{{ formatBytes(systemHealth.checks.memory.used.heapUsed) }}</span>
                </div>
                <div class="flex justify-between items-center">
                  <span class="text-sm text-gray-600">系统时间</span>
                  <span class="text-sm text-gray-800">{{ formatDateTime(systemHealth.timestamp) }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- 快速操作 -->
          <div class="bg-white rounded-lg shadow-md">
            <div class="p-6 border-b border-gray-200">
              <h2 class="text-xl font-semibold text-gray-800">快速操作</h2>
            </div>
            <div class="p-6 space-y-3">
              <button
                @click="backupDatabase"
                :disabled="backingUp"
                class="w-full bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Download v-if="!backingUp" class="w-4 h-4 inline mr-2" />
                <Loader v-else class="w-4 h-4 inline mr-2 animate-spin" />
                {{ backingUp ? '备份中...' : '备份数据库' }}
              </button>
              <button
                @click="refreshStats"
                :disabled="refreshing"
                class="w-full bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <RefreshCw v-if="!refreshing" class="w-4 h-4 inline mr-2" />
                <Loader v-else class="w-4 h-4 inline mr-2 animate-spin" />
                {{ refreshing ? '刷新中...' : '刷新统计' }}
              </button>
              <button
                @click="showTableStructure = true"
                class="w-full bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700"
              >
                <Settings class="w-4 h-4 inline mr-2" />
                表结构管理
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 表结构模态框 -->
    <div v-if="showTableStructure" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[80vh] overflow-hidden">
        <div class="p-6 border-b border-gray-200 flex justify-between items-center">
          <h2 class="text-xl font-semibold text-gray-800">表结构信息</h2>
          <button
            @click="showTableStructure = false"
            class="text-gray-400 hover:text-gray-600"
          >
            <X class="w-6 h-6" />
          </button>
        </div>
        <div class="p-6 overflow-y-auto max-h-[60vh]">
          <div v-if="currentTableColumns.length > 0" class="overflow-x-auto">
            <table class="min-w-full divide-y divide-gray-200">
              <thead class="bg-gray-50">
                <tr>
                  <th class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">字段名</th>
                  <th class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">数据类型</th>
                  <th class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">长度</th>
                  <th class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">可空</th>
                  <th class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">默认值</th>
                  <th class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">注释</th>
                </tr>
              </thead>
              <tbody class="bg-white divide-y divide-gray-200">
                <tr v-for="column in currentTableColumns" :key="column.columnName" class="hover:bg-gray-50">
                  <td class="px-4 py-2 text-sm font-medium text-gray-900">{{ column.columnName }}</td>
                  <td class="px-4 py-2 text-sm text-gray-900">{{ column.dataType }}</td>
                  <td class="px-4 py-2 text-sm text-gray-900">{{ column.maxLength || '-' }}</td>
                  <td class="px-4 py-2 text-sm text-gray-900">{{ column.isNullable === 'YES' ? '是' : '否' }}</td>
                  <td class="px-4 py-2 text-sm text-gray-900">{{ column.defaultValue || '-' }}</td>
                  <td class="px-4 py-2 text-sm text-gray-900">{{ column.columnComment || '-' }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div v-else class="text-center text-gray-500 py-8">
            请选择要查看的表
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useAdminStore } from '@/stores/admin'
import { ElMessage } from 'element-plus'
import {
  Users,
  Package,
  BookOpen,
  MessageSquare,
  Download,
  RefreshCw,
  Settings,
  X,
  Loader
} from 'lucide-vue-next'

const adminStore = useAdminStore()

// 数据
const stats = ref({
  users: 0,
  foods: 0,
  knowledge: 0,
  chatMessages: 0
})

const tables = ref([])
const systemHealth = ref({
  status: 'healthy',
  timestamp: new Date().toISOString(),
  checks: {
    database: { status: 'healthy', responseTime: 0, details: {} },
    memory: { status: 'healthy', used: {}, details: {} },
    disk: { status: 'healthy', details: {} }
  }
})

const sqlQuery = ref('')
const queryResult = ref(null)
const executingQuery = ref(false)
const backingUp = ref(false)
const refreshing = ref(false)
const showTableStructure = ref(false)
const currentTableColumns = ref([])

// 生命周期
onMounted(async () => {
  await loadStats()
  await loadTables()
  await loadSystemHealth()
})

// 方法
const loadStats = async () => {
  try {
    const response = await adminStore.getStats()
    if (response.success) {
      stats.value = response.data
    }
  } catch (error) {
    ElMessage.error('加载统计数据失败')
  }
}

const loadTables = async () => {
  try {
    const response = await adminStore.getTables()
    if (response.success) {
      tables.value = response.data
    }
  } catch (error) {
    ElMessage.error('加载数据表失败')
  }
}

const loadSystemHealth = async () => {
  try {
    const response = await adminStore.getSystemHealth()
    if (response.success) {
      systemHealth.value = response.data
    }
  } catch (error) {
    ElMessage.error('加载系统状态失败')
  }
}

const viewTableStructure = async (tableName) => {
  try {
    const response = await adminStore.getTableColumns(tableName)
    if (response.success) {
      currentTableColumns.value = response.data
      showTableStructure.value = true
    }
  } catch (error) {
    ElMessage.error('加载表结构失败')
  }
}

const viewTableData = (tableName) => {
  sqlQuery.value = `SELECT * FROM ${tableName} LIMIT 20`
  executeQuery()
}

const executeQuery = async () => {
  if (!sqlQuery.value.trim()) {
    ElMessage.warning('请输入SQL查询语句')
    return
  }

  executingQuery.value = true
  try {
    const response = await adminStore.executeQuery(sqlQuery.value)
    if (response.success) {
      queryResult.value = response.data
      ElMessage.success(`查询成功，返回 ${response.rowCount} 行数据`)
    }
  } catch (error) {
    ElMessage.error('执行查询失败：' + error.message)
  } finally {
    executingQuery.value = false
  }
}

const backupDatabase = async () => {
  backingUp.value = true
  try {
    const response = await adminStore.backupDatabase()
    if (response.success) {
      ElMessage.success('数据库备份成功')
      // 这里可以添加下载备份数据的逻辑
      downloadBackup(response.data)
    }
  } catch (error) {
    ElMessage.error('数据库备份失败')
  } finally {
    backingUp.value = false
  }
}

const downloadBackup = (data) => {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `database-backup-${new Date().toISOString().slice(0, 10)}.json`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

const refreshStats = async () => {
  refreshing.value = true
  try {
    await loadStats()
    await loadTables()
    await loadSystemHealth()
    ElMessage.success('数据刷新成功')
  } catch (error) {
    ElMessage.error('数据刷新失败')
  } finally {
    refreshing.value = false
  }
}

// 工具函数
const formatBytes = (bytes) => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

const formatDateTime = (dateString) => {
  return new Date(dateString).toLocaleString('zh-CN')
}

const formatCellValue = (value) => {
  if (value === null) return 'NULL'
  if (value === undefined) return 'undefined'
  if (typeof value === 'object') return JSON.stringify(value)
  return String(value)
}
</script>

<style scoped>
.database-admin {
  min-height: calc(100vh - 64px);
  background-color: #f9fafb;
}
</style>