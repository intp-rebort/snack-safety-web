<template>
  <div class="database-manager">
    <div class="container mx-auto px-4 py-8">
      <!-- 页面标题 -->
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-gray-800 mb-2">数据库管理</h1>
        <p class="text-gray-600">管理和监控数据库状态，执行维护操作</p>
      </div>

      <!-- 状态概览卡片 -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div class="bg-white rounded-lg shadow-md p-6">
          <div class="flex items-center">
            <div class="p-3 rounded-full bg-green-100 text-green-600">
              <DatabaseIcon class="w-6 h-6" />
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-600">连接状态</p>
              <p class="text-2xl font-bold text-gray-900">{{ connectionStatus }}</p>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-lg shadow-md p-6">
          <div class="flex items-center">
            <div class="p-3 rounded-full bg-blue-100 text-blue-600">
              <TableIcon class="w-6 h-6" />
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-600">表数量</p>
              <p class="text-2xl font-bold text-gray-900">{{ tableCount }}</p>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-lg shadow-md p-6">
          <div class="flex items-center">
            <div class="p-3 rounded-full bg-purple-100 text-purple-600">
              <UsersIcon class="w-6 h-6" />
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-600">总记录数</p>
              <p class="text-2xl font-bold text-gray-900">{{ totalRecords }}</p>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-lg shadow-md p-6">
          <div class="flex items-center">
            <div class="p-3 rounded-full bg-orange-100 text-orange-600">
              <ClockIcon class="w-6 h-6" />
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-600">数据库大小</p>
              <p class="text-2xl font-bold text-gray-900">{{ databaseSize }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- 操作按钮 -->
      <div class="bg-white rounded-lg shadow-md p-6 mb-8">
        <h2 class="text-xl font-semibold text-gray-800 mb-4">数据库操作</h2>
        <div class="flex flex-wrap gap-4">
          <button
            @click="testConnection"
            :disabled="isTestingConnection"
            class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
          >
            <RefreshIcon v-if="isTestingConnection" class="w-4 h-4 mr-2 animate-spin" />
            <CheckCircleIcon v-else class="w-4 h-4 mr-2" />
            测试连接
          </button>

          <button
            @click="backupDatabase"
            :disabled="isBackingUp"
            class="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
          >
            <DownloadIcon v-if="isBackingUp" class="w-4 h-4 mr-2 animate-spin" />
            <DownloadIcon v-else class="w-4 h-4 mr-2" />
            备份数据库
          </button>

          <button
            @click="optimizeTables"
            :disabled="isOptimizing"
            class="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
          >
            <ToolIcon v-if="isOptimizing" class="w-4 h-4 mr-2 animate-spin" />
            <ToolIcon v-else class="w-4 h-4 mr-2" />
            优化表
          </button>

          <button
            @click="showMigrationDialog"
            class="px-4 py-2 bg-orange-600 text-white rounded-md hover:bg-orange-700 flex items-center"
          >
            <MigrationIcon class="w-4 h-4 mr-2" />
            运行迁移
          </button>

          <button
            @click="showResetDialog"
            class="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 flex items-center"
          >
            <AlertTriangleIcon class="w-4 h-4 mr-2" />
            重置数据库
          </button>
        </div>
      </div>

      <!-- 表结构信息 -->
      <div class="bg-white rounded-lg shadow-md p-6 mb-8">
        <div class="flex justify-between items-center mb-4">
          <h2 class="text-xl font-semibold text-gray-800">表结构信息</h2>
          <button
            @click="loadTableInfo"
            :disabled="isLoadingTables"
            class="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 disabled:opacity-50 flex items-center"
          >
            <RefreshIcon v-if="isLoadingTables" class="w-3 h-3 mr-1 animate-spin" />
            <RefreshIcon v-else class="w-3 h-3 mr-1" />
            刷新
          </button>
        </div>

        <div v-if="tableInfo.length > 0" class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">表名</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">记录数</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">数据大小</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">索引大小</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">最后更新</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr v-for="table in tableInfo" :key="table.name" class="hover:bg-gray-50">
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{{ table.name }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ formatNumber(table.rowCount) }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ formatBytes(table.dataSize) }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ formatBytes(table.indexSize) }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ formatDate(table.lastUpdate) }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  <button
                    @click="viewTableData(table.name)"
                    class="text-blue-600 hover:text-blue-900 mr-2"
                  >
                    查看数据
                  </button>
                  <button
                    @click="truncateTable(table.name)"
                    class="text-red-600 hover:text-red-900"
                  >
                    清空
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div v-else class="text-center py-8 text-gray-500">
          <DatabaseIcon class="w-12 h-12 mx-auto mb-4 text-gray-300" />
          <p>暂无表结构信息</p>
        </div>
      </div>

      <!-- 最近操作日志 -->
      <div class="bg-white rounded-lg shadow-md p-6">
        <div class="flex justify-between items-center mb-4">
          <h2 class="text-xl font-semibold text-gray-800">最近操作日志</h2>
          <button
            @click="loadOperationLogs"
            :disabled="isLoadingLogs"
            class="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 disabled:opacity-50 flex items-center"
          >
            <RefreshIcon v-if="isLoadingLogs" class="w-3 h-3 mr-1 animate-spin" />
            <RefreshIcon v-else class="w-3 h-3 mr-1" />
            刷新
          </button>
        </div>

        <div v-if="operationLogs.length > 0" class="space-y-4">
          <div
            v-for="log in operationLogs"
            :key="log.id"
            class="border-l-4 pl-4 py-2"
            :class="getLogBorderColor(log.level)"
          >
            <div class="flex justify-between items-start">
              <div>
                <p class="font-medium text-gray-900">{{ log.operation }}</p>
                <p class="text-sm text-gray-600">{{ log.details }}</p>
              </div>
              <span class="text-xs text-gray-500">{{ formatDateTime(log.createdAt) }}</span>
            </div>
          </div>
        </div>
        <div v-else class="text-center py-8 text-gray-500">
          <FileTextIcon class="w-12 h-12 mx-auto mb-4 text-gray-300" />
          <p>暂无操作日志</p>
        </div>
      </div>
    </div>

    <!-- 迁移对话框 -->
    <div v-if="showMigrationModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg p-6 w-full max-w-md">
        <h3 class="text-lg font-semibold text-gray-800 mb-4">运行数据库迁移</h3>
        <p class="text-gray-600 mb-6">此操作将执行所有待处理的数据库迁移。请确保已备份重要数据。</p>
        <div class="flex justify-end space-x-4">
          <button
            @click="showMigrationModal = false"
            class="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
          >
            取消
          </button>
          <button
            @click="runMigrations"
            :disabled="isRunningMigrations"
            class="px-4 py-2 bg-orange-600 text-white rounded-md hover:bg-orange-700 disabled:opacity-50 flex items-center"
          >
            <MigrationIcon v-if="!isRunningMigrations" class="w-4 h-4 mr-2" />
            <RefreshIcon v-else class="w-4 h-4 mr-2 animate-spin" />
            {{ isRunningMigrations ? '运行中...' : '确认运行' }}
          </button>
        </div>
      </div>
    </div>

    <!-- 重置数据库对话框 -->
    <div v-if="showResetModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg p-6 w-full max-w-md">
        <h3 class="text-lg font-semibold text-red-600 mb-4">⚠️ 危险操作</h3>
        <p class="text-gray-600 mb-6">
          此操作将重置整个数据库，删除所有数据并重新创建表结构。此操作不可恢复，请确保已备份所有重要数据。
        </p>
        <div class="mb-4">
          <label class="block text-sm font-medium text-gray-700 mb-2">
            请输入 "RESET" 确认操作：
          </label>
          <input
            v-model="resetConfirmation"
            type="text"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
            placeholder="输入 RESET"
          />
        </div>
        <div class="flex justify-end space-x-4">
          <button
            @click="showResetModal = false"
            class="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
          >
            取消
          </button>
          <button
            @click="resetDatabase"
            :disabled="isResettingDatabase || resetConfirmation !== 'RESET'"
            class="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
          >
            <AlertTriangleIcon v-if="!isResettingDatabase" class="w-4 h-4 mr-2" />
            <RefreshIcon v-else class="w-4 h-4 mr-2 animate-spin" />
            {{ isResettingDatabase ? '重置中...' : '确认重置' }}
          </button>
        </div>
      </div>
    </div>

    <!-- 数据查看对话框 -->
    <div v-if="showDataModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg p-6 w-full max-w-4xl max-h-[80vh] overflow-hidden">
        <div class="flex justify-between items-center mb-4">
          <h3 class="text-lg font-semibold text-gray-800">表数据: {{ currentTable }}</h3>
          <button
            @click="showDataModal = false"
            class="text-gray-400 hover:text-gray-600"
          >
            <XIcon class="w-6 h-6" />
          </button>
        </div>
        <div class="overflow-auto max-h-[60vh]">
          <table v-if="tableData.length > 0" class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50 sticky top-0">
              <tr>
                <th
                  v-for="column in tableColumns"
                  :key="column"
                  class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  {{ column }}
                </th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr v-for="(row, index) in tableData" :key="index" class="hover:bg-gray-50">
                <td
                  v-for="column in tableColumns"
                  :key="column"
                  class="px-4 py-2 text-sm text-gray-900 whitespace-nowrap max-w-xs truncate"
                  :title="formatCellValue(row[column])"
                >
                  {{ formatCellValue(row[column]) }}
                </td>
              </tr>
            </tbody>
          </table>
          <div v-else class="text-center py-8 text-gray-500">
            <DatabaseIcon class="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <p>暂无数据</p>
          </div>
        </div>
        <div class="flex justify-between items-center mt-4 pt-4 border-t">
          <div class="text-sm text-gray-600">
            显示 {{ tableData.length }} 条记录
          </div>
          <div class="flex space-x-2">
            <button
              @click="exportTableData"
              class="px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700 flex items-center"
            >
              <DownloadIcon class="w-3 h-3 mr-1" />
              导出
            </button>
            <button
              @click="truncateTable(currentTable)"
              class="px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700 flex items-center"
            >
              <TrashIcon class="w-3 h-3 mr-1" />
              清空表
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import {
  DatabaseIcon,
  TableIcon,
  UsersIcon,
  ClockIcon,
  RefreshIcon,
  DownloadIcon,
  ToolIcon,
  MigrationIcon,
  AlertTriangleIcon,
  CheckCircleIcon,
  FileTextIcon,
  XIcon,
  TrashIcon
} from 'lucide-vue-next';

// 状态变量
const connectionStatus = ref('未知');
const tableCount = ref(0);
const totalRecords = ref(0);
const databaseSize = ref('0 MB');
const tableInfo = ref([]);
const operationLogs = ref([]);
const tableData = ref([]);
const tableColumns = ref([]);
const currentTable = ref('');

// 加载状态
const isTestingConnection = ref(false);
const isBackingUp = ref(false);
const isOptimizing = ref(false);
const isRunningMigrations = ref(false);
const isResettingDatabase = ref(false);
const isLoadingTables = ref(false);
const isLoadingLogs = ref(false);

// 模态框状态
const showMigrationModal = ref(false);
const showResetModal = ref(false);
const showDataModal = ref(false);
const resetConfirmation = ref('');

/**
 * 测试数据库连接
 */
const testConnection = async () => {
  isTestingConnection.value = true;
  try {
    const response = await fetch('/api/admin/database/test-connection', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json'
      }
    });
    
    const result = await response.json();
    
    if (response.ok) {
      connectionStatus.value = result.connected ? '已连接' : '未连接';
      ElMessage.success(result.message || '连接测试完成');
    } else {
      connectionStatus.value = '连接失败';
      ElMessage.error(result.message || '连接测试失败');
    }
  } catch (error) {
    connectionStatus.value = '连接错误';
    ElMessage.error('连接测试出错: ' + error.message);
  } finally {
    isTestingConnection.value = false;
  }
};

/**
 * 备份数据库
 */
const backupDatabase = async () => {
  try {
    await ElMessageBox.confirm(
      '此操作将创建数据库备份，可能需要一些时间。是否继续？',
      '确认备份',
      {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        type: 'info'
      }
    );

    isBackingUp.value = true;
    
    const response = await fetch('/api/admin/database/backup', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json'
      }
    });
    
    const result = await response.json();
    
    if (response.ok) {
      ElMessage.success('数据库备份成功！');
      // 下载备份文件
      if (result.downloadUrl) {
        window.open(result.downloadUrl, '_blank');
      }
    } else {
      ElMessage.error(result.message || '备份失败');
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('备份出错: ' + error.message);
    }
  } finally {
    isBackingUp.value = false;
  }
};

/**
 * 优化数据库表
 */
const optimizeTables = async () => {
  try {
    await ElMessageBox.confirm(
      '此操作将优化所有数据库表，可能需要一些时间。是否继续？',
      '确认优化',
      {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        type: 'info'
      }
    );

    isOptimizing.value = true;
    
    const response = await fetch('/api/admin/database/optimize', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json'
      }
    });
    
    const result = await response.json();
    
    if (response.ok) {
      ElMessage.success('数据库优化完成！');
      loadTableInfo(); // 重新