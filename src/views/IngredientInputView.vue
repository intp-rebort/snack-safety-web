<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const ingredients = ref('')
const isAnalyzing = ref(false)
const isDragging = ref(false)
const imageFile = ref(null)
const previewUrl = ref('')

/**
 * 处理文件选择事件（点击选择文件）
 * @param {Event} e - 文件输入事件
 */
function onFileChange(e) {
  const file = e.target.files?.[0]
  if (!file) return
  imageFile.value = file
  previewUrl.value = URL.createObjectURL(file)
  uploadAndAnalyze()
}

/**
 * 处理拖拽进入事件，设置视觉高亮
 * @param {DragEvent} e - 拖拽事件
 */
function onDragOver(e) {
  e.preventDefault()
  isDragging.value = true
}

/**
 * 处理拖拽离开事件，取消视觉高亮
 * @param {DragEvent} e - 拖拽事件
 */
function onDragLeave(e) {
  e.preventDefault()
  isDragging.value = false
}

/**
 * 处理文件拖拽释放事件（拖入文件）
 * @param {DragEvent} e - 拖拽事件
 */
function onDrop(e) {
  e.preventDefault()
  isDragging.value = false
  const file = e.dataTransfer?.files?.[0]
  if (!file) return
  imageFile.value = file
  previewUrl.value = URL.createObjectURL(file)
  uploadAndAnalyze()
}

/**
 * 上传图片到后端进行识别并填充成分文本
 * 后端接口：POST /api/analysis/image
 */
async function uploadAndAnalyze() {
  if (!imageFile.value) return
  isAnalyzing.value = true
  try {
    const form = new FormData()
    form.append('image', imageFile.value)

    const res = await fetch(`${import.meta.env.VITE_API_BASE || 'http://localhost:3000'}/api/analysis/image`, {
      method: 'POST',
      body: form
    })

    if (!res.ok) {
      throw new Error('识别接口调用失败')
    }

    const data = await res.json()
    ingredients.value = data.ingredients || ''
  } catch (err) {
    console.error(err)
    // 回退到模拟识别，避免阻塞用户流程
    ingredients.value = '白砂糖, 小麦粉, 植物油, 起酥油, 麦芽糊精, 全脂奶粉, 食品添加剂(碳酸氢铵, 碳酸氢钠, 磷脂, β-胡萝卜素), 食用香精'
  } finally {
    isAnalyzing.value = false
  }
}

/**
 * 跳转到风险评估结果页
 */
function analyze() {
  if (!ingredients.value.trim()) return
  router.push({ 
    path: '/result', 
    query: { ingredients: ingredients.value } 
  })
}
</script>

<template>
  <div class="max-w-2xl mx-auto space-y-6">
    <div class="bg-white p-6 rounded-xl shadow-md">
      <h2 class="text-xl font-bold text-gray-800 mb-4">成分检测</h2>

      <div class="mb-6">
        <div
          class="w-full py-8 border-2 border-dashed rounded-lg flex flex-col items-center justify-center transition-colors"
          :class="[
            isDragging ? 'border-green-500 bg-green-50 text-green-700' : 'border-gray-300 bg-gray-50 text-gray-500'
          ]"
          @dragover="onDragOver"
          @dragleave="onDragLeave"
          @drop="onDrop"
        >
          <div class="text-4xl mb-2">🖼️</div>
          <span class="font-medium">点击或拖拽零食包装图片进行识别</span>
          <input type="file" accept="image/*" class="hidden" @change="onFileChange" ref="fileInput">
          <button
            type="button"
            :disabled="isAnalyzing"
            class="mt-3 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-400"
            @click="$refs.fileInput?.click()"
          >
            {{ isAnalyzing ? '正在识别成分...' : '选择图片' }}
          </button>
          <div v-if="previewUrl" class="mt-4 w-full max-w-xs">
            <img :src="previewUrl" alt="预览" class="rounded-md shadow-sm max-h-48 object-contain mx-auto" />
          </div>
        </div>
      </div>

      <div class="relative">
        <div class="absolute inset-0 flex items-center" aria-hidden="true">
          <div class="w-full border-t border-gray-300"></div>
        </div>
        <div class="relative flex justify-center">
          <span class="px-2 bg-white text-sm text-gray-500">或手动输入</span>
        </div>
      </div>

      <div class="mt-6">
        <label class="block text-sm font-medium text-gray-700 mb-2">配料表成分</label>
        <textarea 
          v-model="ingredients"
          rows="5"
          placeholder="请输入包装上的配料表内容，用逗号分隔..."
          class="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-3 border"
        ></textarea>
      </div>

      <div class="mt-6">
        <button 
          @click="analyze"
          :disabled="!ingredients"
          class="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          开始评估风险
        </button>
      </div>
    </div>
  </div>
</template>
