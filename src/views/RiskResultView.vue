<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const ingredientsStr = route.query.ingredients || ''
const ingredientsList = ingredientsStr.split(/[,，、]/).map(i => i.trim()).filter(i => i)

// 简单的风险分析逻辑 (Mock)
const analysis = computed(() => {
  let riskLevel = 'low' // low, medium, high
  let score = 90
  let warnings = []
  let advice = '该零食成分相对安全，可以适量食用。'

  // 检查高糖
  if (ingredientsList.some(i => i.includes('糖') || i.includes('蜜') || i.includes('浆'))) {
    score -= 10
    warnings.push('含糖量可能较高，注意蛀牙风险')
  }

  // 检查添加剂
  const additives = ingredientsList.filter(i => i.includes('剂') || i.includes('素') || i.includes('红') || i.includes('黄'))
  if (additives.length > 3) {
    score -= 15
    riskLevel = 'medium'
    warnings.push('含有较多食品添加剂')
  }

  // 检查过敏源
  const userAllergies = userStore.profile.allergies
  const foundAllergies = userAllergies.filter(a => ingredientsStr.includes(a))
  
  if (foundAllergies.length > 0) {
    riskLevel = 'high'
    score = 0
    warnings.unshift(`⚠️ 包含过敏成分：${foundAllergies.join(', ')}`)
    advice = '检测到严重过敏源，绝对禁止食用！'
  } else if (score < 60) {
    riskLevel = 'high'
    advice = '该零食不够健康，建议少吃或不吃。'
  } else if (score < 80) {
    riskLevel = 'medium'
    advice = '可以偶尔解馋，不要作为正餐。'
  }

  return { riskLevel, score, warnings, advice }
})

const colorMap = {
  low: 'text-green-600',
  medium: 'text-yellow-600',
  high: 'text-red-600'
}

const bgMap = {
  low: 'bg-green-100',
  medium: 'bg-yellow-100',
  high: 'bg-red-100'
}
</script>

<template>
  <div class="max-w-2xl mx-auto space-y-6">
    <div class="bg-white p-6 rounded-xl shadow-md text-center">
      <h2 class="text-2xl font-bold text-gray-800 mb-2">评估结果</h2>
      <div class="my-6 flex justify-center">
        <div 
          class="w-32 h-32 rounded-full border-8 flex items-center justify-center"
          :class="[
            analysis.riskLevel === 'low' ? 'border-green-500 text-green-600' :
            analysis.riskLevel === 'medium' ? 'border-yellow-500 text-yellow-600' : 'border-red-500 text-red-600'
          ]"
        >
          <span class="text-4xl font-bold">{{ analysis.score }}</span>
          <span class="text-sm ml-1">分</span>
        </div>
      </div>
      
      <div class="p-4 rounded-lg mb-4" :class="bgMap[analysis.riskLevel]">
        <h3 class="font-bold text-lg mb-1" :class="colorMap[analysis.riskLevel]">
          {{ analysis.riskLevel === 'low' ? '安全等级：高' : analysis.riskLevel === 'medium' ? '安全等级：中' : '安全等级：低 (危险)' }}
        </h3>
        <p class="text-gray-700">{{ analysis.advice }}</p>
      </div>

      <div v-if="analysis.warnings.length" class="text-left bg-gray-50 p-4 rounded-lg">
        <h4 class="font-bold text-gray-700 mb-2">风险提示：</h4>
        <ul class="list-disc pl-5 space-y-1">
          <li v-for="(warn, idx) in analysis.warnings" :key="idx" class="text-red-600">
            {{ warn }}
          </li>
        </ul>
      </div>

      <div class="mt-6 text-left">
        <h4 class="font-bold text-gray-700 mb-2">检测成分：</h4>
        <div class="flex flex-wrap gap-2">
          <span 
            v-for="item in ingredientsList" 
            :key="item"
            class="px-2 py-1 bg-gray-100 text-gray-600 rounded text-sm"
          >
            {{ item }}
          </span>
        </div>
      </div>

      <div class="mt-8 flex gap-4">
        <button @click="router.push('/check')" class="flex-1 py-2 border border-gray-300 rounded-md hover:bg-gray-50">
          重新检测
        </button>
        <button @click="router.push('/chat')" class="flex-1 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
          咨询助手
        </button>
      </div>
    </div>
  </div>
</template>
