<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const keyword = ref('')

// Mock Data
const foodDatabase = [
  { id: 1, name: '奥利奥饼干', brand: '亿滋', ingredients: '小麦粉, 白砂糖, 植物油, 可可粉, 淀粉, 食用盐, 食品添加剂' },
  { id: 2, name: '乐事薯片 (原味)', brand: '百事', ingredients: '马铃薯, 植物油, 食用盐' },
  { id: 3, name: '旺仔小馒头', brand: '旺旺', ingredients: '马铃薯淀粉, 白砂糖, 鸡蛋, 蜂蜜, 脱脂奶粉' },
  { id: 4, name: '卫龙辣条', brand: '卫龙', ingredients: '小麦粉, 植物油, 饮用水, 食用盐, 白砂糖, 香辛料, 辣椒红' },
  { id: 5, name: '好丽友派', brand: '好丽友', ingredients: '小麦粉, 白砂糖, 鸡蛋, 起酥油, 可可粉, 代可可脂' },
]

const results = computed(() => {
  if (!keyword.value) return []
  return foodDatabase.filter(f => f.name.includes(keyword.value) || f.brand.includes(keyword.value))
})

function check(food) {
  router.push({ path: '/result', query: { ingredients: food.ingredients } })
}
</script>

<template>
  <div class="max-w-2xl mx-auto">
    <div class="bg-white p-6 rounded-xl shadow-md mb-6">
      <h2 class="text-xl font-bold text-gray-800 mb-4">食品查询</h2>
      <div class="relative">
        <input 
          v-model="keyword"
          type="text" 
          placeholder="搜索零食名称或品牌..." 
          class="block w-full pl-4 pr-10 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
        >
        <div class="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
          <span class="text-gray-400">🔍</span>
        </div>
      </div>
    </div>

    <div v-if="results.length > 0" class="space-y-4">
      <div 
        v-for="food in results" 
        :key="food.id"
        class="bg-white p-4 rounded-lg shadow-sm hover:shadow-md transition-shadow flex justify-between items-center"
      >
        <div>
          <h3 class="font-bold text-gray-800">{{ food.name }}</h3>
          <p class="text-sm text-gray-500">{{ food.brand }}</p>
          <p class="text-xs text-gray-400 mt-1 truncate max-w-xs">{{ food.ingredients }}</p>
        </div>
        <button 
          @click="check(food)"
          class="px-4 py-2 bg-green-50 text-green-700 rounded-md text-sm font-medium hover:bg-green-100"
        >
          查看风险
        </button>
      </div>
    </div>

    <div v-else-if="keyword" class="text-center text-gray-500 py-10">
      未找到相关零食，请尝试缩短关键词，或使用“查成分”功能手动输入。
    </div>

    <div v-else class="text-center text-gray-400 py-10">
      输入关键词开始搜索...
    </div>
  </div>
</template>
