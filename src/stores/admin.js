import { defineStore } from 'pinia'
import api from '@/utils/api'

/**
 * 管理员存储
 * 管理数据库、系统配置等管理员功能
 */
export const useAdminStore = defineStore('admin', {
  state: () => ({
    loading: false,
    error: null,
    stats: {
      users: 0,
      foods: 0,
      knowledge: 0,
      chatMessages: 0
    },
    tables: [],
    systemConfig: {},
    systemHealth: {}
  }),

  getters: {
    isLoading: (state) => state.loading,
    hasError: (state) => !!state.error,
    errorMessage: (state) => state.error
  },

  actions: {
    /**
     * 获取数据库统计信息
     */
    async getStats() {
      this.loading = true
      this.error = null
      
      try {
        const response = await api.get('/admin/stats')
        if (response.data.success) {
          this.stats = response.data.data
          return response.data
        }
        throw new Error(response.data.message || '获取统计信息失败')
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    /**
     * 获取数据表列表
     */
    async getTables() {
      this.loading = true
      this.error = null
      
      try {
        const response = await api.get('/admin/database/tables')
        if (response.data.success) {
          this.tables = response.data.data
          return response.data
        }
        throw new Error(response.data.message || '获取数据表失败')
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    /**
     * 获取表字段信息
     * @param {string} tableName - 表名
     */
    async getTableColumns(tableName) {
      this.loading = true
      this.error = null
      
      try {
        const response = await api.get(`/admin/database/tables/${tableName}/columns`)
        if (response.data.success) {
          return response.data
        }
        throw new Error(response.data.message || '获取表字段信息失败')
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    /**
     * 执行SQL查询
     * @param {string} sql - SQL语句
     */
    async executeQuery(sql) {
      this.loading = true
      this.error = null
      
      try {
        const response = await api.post('/admin/database/query', { sql })
        if (response.data.success) {
          return response.data
        }
        throw new Error(response.data.message || '执行查询失败')
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    /**
     * 备份数据库
     * @param {Array} tables - 要备份的表名数组，空数组表示备份所有表
     */
    async backupDatabase(tables = []) {
      this.loading = true
      this.error = null
      
      try {
        const response = await api.post('/admin/database/backup', { tables })
        if (response.data.success) {
          return response.data
        }
        throw new Error(response.data.message || '备份数据库失败')
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    /**
     * 获取系统配置
     */
    async getSystemConfig() {
      this.loading = true
      this.error = null
      
      try {
        const response = await api.get('/admin/config')
        if (response.data.success) {
          this.systemConfig = response.data.data
          return response.data
        }
        throw new Error(response.data.message || '获取系统配置失败')
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    /**
     * 获取用户活动日志
     * @param {Object} params - 查询参数
     */
    async getUserLogs(params = {}) {
      this.loading = true
      this.error = null
      
      try {
        const response = await api.get('/admin/logs/users', { params })
        if (response.data.success) {
          return response.data
        }
        throw new Error(response.data.message || '获取用户日志失败')
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    /**
     * 获取系统健康状态
     */
    async getSystemHealth() {
      this.loading = true
      this.error = null
      
      try {
        const response = await api.get('/admin/health')
        if (response.data.success) {
          this.systemHealth = response.data.data
          return response.data
        }
        throw new Error(response.data.message || '获取系统健康状态失败')
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    /**
     * 清空错误信息
     */
    clearError() {
      this.error = null
    },

    /**
     * 重置存储状态
     */
    reset() {
      this.loading = false
      this.error = null
      this.stats = {
        users: 0,
        foods: 0,
        knowledge: 0,
        chatMessages: 0
      }
      this.tables = []
      this.systemConfig = {}
      this.systemHealth = {}
    }
  }
})