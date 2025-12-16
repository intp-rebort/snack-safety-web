<script setup>
import { ref } from 'vue'
import { useUserStore } from '@/stores/user'
import { useRouter } from 'vue-router'

const store = useUserStore()
const router = useRouter()

const form = ref({ ...store.profile })

const allergyOptions = ['花生', '牛奶', '鸡蛋', '海鲜', '坚果', '小麦', '大豆']
const conditionOptions = ['糖尿病', '肥胖', '高血压', '乳糖不耐受']

function toggleOption(list, option) {
  const index = list.indexOf(option)
  if (index === -1) {
    list.push(option)
  } else {
    list.splice(index, 1)
  }
}

function save() {
  store.updateProfile(form.value)
  // 使用简单的 alert 模拟反馈
  alert('个人档案保存成功！')
  router.push('/')
}
</script>

<template>
  <div class="max-w-2xl mx-auto bg-white rounded-xl shadow-md overflow-hidden">
    <div class="p-8">
      <h2 class="text-2xl font-bold mb-6 text-gray-800 border-b pb-2">个人健康档案</h2>
      
      <form @submit.prevent="save" class="space-y-6">
        <div>
          <label class="block text-sm font-medium text-gray-700">昵称</label>
          <input v-model="form.name" type="text" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm p-2 border" required>
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700">年龄 (岁)</label>
            <input v-model.number="form.age" type="number" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm p-2 border" required>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700">体重 (kg)</label>
            <input v-model.number="form.weight" type="number" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm p-2 border" required>
          </div>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">过敏源 (多选)</label>
          <div class="flex flex-wrap gap-2">
            <button 
              type="button"
              v-for="option in allergyOptions" 
              :key="option"
              @click="toggleOption(form.allergies, option)"
              :class="[
                form.allergies.includes(option) ? 'bg-red-500 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200',
                'px-3 py-1 rounded-full text-sm font-medium transition-colors'
              ]"
            >
              {{ option }}
            </button>
          </div>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">健康状况 (多选)</label>
          <div class="flex flex-wrap gap-2">
            <button 
              type="button"
              v-for="option in conditionOptions" 
              :key="option"
              @click="toggleOption(form.conditions, option)"
              :class="[
                form.conditions.includes(option) ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200',
                'px-3 py-1 rounded-full text-sm font-medium transition-colors'
              ]"
            >
              {{ option }}
            </button>
          </div>
        </div>

        <div class="pt-4">
          <button type="submit" class="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500">
            保存档案
          </button>
        </div>
      </form>
    </div>
  </div>
</template>
