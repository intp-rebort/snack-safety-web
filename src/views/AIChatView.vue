<script setup>
import { ref, nextTick, onMounted } from 'vue'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()

const messages = ref([
  { 
    id: 1, 
    text: '你好！我是零食安全小卫士🛡️，专门为你解答关于零食安全、食品添加剂和健康饮食的问题。有什么可以帮助你的吗？', 
    isUser: false,
    timestamp: new Date().toLocaleTimeString()
  }
])
const inputText = ref('')
const chatContainer = ref(null)
const isTyping = ref(false)
const isLoading = ref(false)

// 常见问题快捷按钮
const quickQuestions = [
  '哪些零食比较健康？',
  '反式脂肪酸是什么？',
  '儿童可以吃辣条吗？',
  '如何判断零食是否安全？',
  '添加剂对人体有害吗？'
]

onMounted(() => {
  scrollToBottom()
})

/**
 * 发送消息
 * 处理用户输入并获取AI回复
 */
async function sendMessage() {
  const text = inputText.value.trim()
  if (!text) return

  // 添加用户消息
  const userMessage = {
    id: Date.now(),
    text,
    isUser: true,
    timestamp: new Date().toLocaleTimeString()
  }
  messages.value.push(userMessage)
  inputText.value = ''
  await scrollToBottom()

  // 显示输入状态
  isTyping.value = true
  isLoading.value = true
  
  try {
    // 模拟API调用延迟
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // 获取AI回复
    const response = getAIResponse(text)
    const aiMessage = {
      id: Date.now() + 1,
      text: response,
      isUser: false,
      timestamp: new Date().toLocaleTimeString()
    }
    
    messages.value.push(aiMessage)
  } catch (error) {
    console.error('获取AI回复失败:', error)
    messages.value.push({
      id: Date.now() + 1,
      text: '抱歉，我遇到了一些问题。请稍后再试。',
      isUser: false,
      timestamp: new Date().toLocaleTimeString()
    })
  } finally {
    isTyping.value = false
    isLoading.value = false
    await scrollToBottom()
  }
}

/**
 * 快速提问
 * @param {string} question - 预设问题
 */
async function quickAsk(question) {
  inputText.value = question
  await sendMessage()
}

/**
 * 获取AI回复
 * @param {string} query - 用户问题
 * @returns {string} AI回复内容
 */
function getAIResponse(query) {
  const lowerQuery = query.toLowerCase()
  
  // 关键词匹配回复
  if (lowerQuery.includes('健康') || lowerQuery.includes('推荐')) {
    return '我推荐选择这些健康零食：\n\n🥜 坚果类：核桃、杏仁、腰果（富含优质脂肪）\n🫐 水果干：无糖蓝莓干、葡萄干（天然糖分）\n🥛 乳制品：酸奶、奶酪（补充钙质）\n🌾 全谷物：燕麦棒、全麦饼干（膳食纤维）\n\n避免选择高糖、高盐、含反式脂肪酸的加工零食。'
  }
  
  if (lowerQuery.includes('反式脂肪') || lowerQuery.includes('反式')) {
    return '反式脂肪酸是对健康有害的不饱和脂肪酸：\n\n⚠️ 危害：增加心血管疾病风险、影响儿童发育\n🔍 识别：查看配料表中是否含"氢化植物油"、"人造奶油"\n🚫 避免：油炸食品、植脂末、代可可脂巧克力\n\n建议选择天然、未加工的食品。'
  }
  
    if (lowerQuery.includes('辣条') || lowerQuery.includes('辣')) {
    return '关于儿童食用辣条的建议：\n\n❌ 不推荐原因：\n• 高油高盐，增加肾脏负担\n• 含多种食品添加剂\n• 辛辣刺激，影响消化系统\n• 可能存在卫生问题\n\n✅ 替代方案：\n• 选择低盐海苔\n• 新鲜蔬菜条\n• 自制低盐小食'
  }
  
  if (lowerQuery.includes('安全') || lowerQuery.includes('判断')) {
    return '判断零食安全性的方法：\n\n📋 查看配料表：\n• 配料越简单越好\n• 避免含反式脂肪酸\n• 注意防腐剂、色素等添加剂\n\n🔍 检查包装：\n• 生产日期和保质期\n• 生产厂家信息\n• 食品安全认证标志\n\n👨‍⚕️ 咨询专业人士：\n有特殊健康状况请咨询医生或营养师。'
  }
  
  if (lowerQuery.includes('添加剂') || lowerQuery.includes('色素')) {
    return '关于食品添加剂的说明：\n\n🔬 合法添加剂：\n• 经过严格安全评估\n• 在规定用量内是安全的\n• 有明确的适用范围\n\n⚠️ 需要注意：\n• 儿童应减少摄入\n• 过敏体质需谨慎\n• 长期大量摄入可能有风险\n\n建议选择添加剂少、天然成分的零食。'
  }
  
  if (lowerQuery.includes('糖') || lowerQuery.includes('甜')) {
    return '关于零食中的糖分：\n\n📊 建议摄入量：\n• 儿童每日不超过25克\n• 成人每日不超过50克\n\n🍯 天然糖源：\n• 水果中的果糖\n• 蜂蜜（适量）\n• 牛奶中的乳糖\n\n🚫 需要限制：\n• 白砂糖、果葡糖浆\n• 各种甜味剂\n• 高糖饮料和糖果'
  }
  
  if (lowerQuery.includes('你好') || lowerQuery.includes('hi')) {
    return '你好！我是你的零食安全小卫士😊\n\n我可以帮你：\n• 分析零食成分安全性\n• 推荐健康零食选择\n• 解释食品添加剂的作用\n• 提供儿童零食建议\n\n有什么想了解的吗？'
  }
  
  // 默认回复
  return '这是一个很好的问题！作为零食安全小卫士，我建议你：\n\n📝 查看配料表，了解食品成分\n🔍 选择知名品牌，确保质量安全\n⚖️ 适量食用，注意营养均衡\n👨‍⚕️ 如有特殊健康状况，请咨询专业医生\n\n你可以告诉我具体想了解哪种零食，我会给你更详细的建议。'
}

/**
 * 滚动到聊天底部
 */
async function scrollToBottom() {
  await nextTick()
  if (chatContainer.value) {
    chatContainer.value.scrollTop = chatContainer.value.scrollHeight
  }
}

/**
 * 清空聊天记录
 */
function clearChat() {
  messages.value = [
    { 
      id: 1, 
      text: '聊天记录已清空。我是零食安全小卫士🛡️，有什么可以帮助你的吗？', 
      isUser: false,
      timestamp: new Date().toLocaleTimeString()
    }
  ]
}
</script>

<template>
  <div class="flex flex-col h-[calc(100vh-140px)] max-w-4xl mx-auto">
    <!-- 聊天头部 -->
    <div class="bg-gradient-to-r from-green-500 to-green-600 p-4 text-white">
      <div class="flex items-center justify-between">
        <div class="flex items-center space-x-3">
          <div class="w-10 h-10 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
            <span class="text-xl">🛡️</span>
          </div>
          <div>
            <h2 class="font-bold text-lg">零食安全小卫士</h2>
            <p class="text-green-100 text-sm">AI智能助手 · 在线</p>
          </div>
        </div>
        <button
          @click="clearChat"
          class="text-white hover:text-green-100 transition-colors p-2 rounded-lg hover:bg-white hover:bg-opacity-10"
          title="清空聊天记录"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
          </svg>
        </button>
      </div>
    </div>

    <!-- 聊天内容区域 -->
    <div ref="chatContainer" class="flex-grow bg-gray-50 overflow-y-auto p-4 space-y-4">
      <!-- 欢迎消息 -->
      <div class="text-center text-gray-500 text-sm mb-4">
        <p>👋 欢迎使用零食安全智能助手！</p>
        <p>我可以帮你解答关于零食安全的各种问题</p>
      </div>

      <!-- 消息列表 -->
      <div 
        v-for="msg in messages" 
        :key="msg.id"
        :class="['flex', msg.isUser ? 'justify-end' : 'justify-start']"
      >
        <div class="max-w-[80%] group">
          <!-- AI头像 -->
          <div v-if="!msg.isUser" class="flex items-start space-x-2">
            <div class="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
              <span class="text-white text-sm">🛡️</span>
            </div>
            <div>
              <div 
                :class="[
                  'rounded-2xl px-4 py-3 text-sm shadow-sm border',
                  msg.isUser 
                    ? 'bg-green-500 text-white rounded-br-none border-green-400' 
                    : 'bg-white text-gray-800 rounded-bl-none border-gray-200'
                ]"
              >
                <div class="whitespace-pre-line">{{ msg.text }}</div>
              </div>
              <div class="text-xs text-gray-400 mt-1 ml-2">{{ msg.timestamp }}</div>
            </div>
          </div>

          <!-- 用户消息 -->
          <div v-else class="flex items-start space-x-2 justify-end">
            <div>
              <div 
                :class="[
                  'rounded-2xl px-4 py-3 text-sm shadow-sm border',
                  'bg-green-500 text-white rounded-br-none border-green-400'
                ]"
              >
                <div class="whitespace-pre-line">{{ msg.text }}</div>
              </div>
              <div class="text-xs text-gray-400 mt-1 text-right">{{ msg.timestamp }}</div>
            </div>
            <div class="w-8 h-8 bg-gray-400 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
              <span class="text-white text-sm">👤</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 输入状态指示器 -->
      <div v-if="isTyping" class="flex justify-start">
        <div class="flex items-start space-x-2">
          <div class="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
            <span class="text-white text-sm">🛡️</span>
          </div>
          <div class="bg-white text-gray-400 rounded-2xl rounded-bl-none px-4 py-3 text-sm shadow-sm border border-gray-200">
            <div class="flex items-center space-x-2">
              <div class="flex space-x-1">
                <div class="w-2 h-2 bg-green-400 rounded-full animate-bounce" style="animation-delay: 0ms"></div>
                <div class="w-2 h-2 bg-green-400 rounded-full animate-bounce" style="animation-delay: 150ms"></div>
                <div class="w-2 h-2 bg-green-400 rounded-full animate-bounce" style="animation-delay: 300ms"></div>
              </div>
              <span>正在思考中...</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 快捷问题区域 -->
    <div class="bg-white border-t border-gray-200 p-4">
      <div class="mb-3">
        <p class="text-sm text-gray-600 mb-2">💡 试试这些问题：</p>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="question in quickQuestions"
            :key="question"
            @click="quickAsk(question)"
            :disabled="isLoading"
            class="px-3 py-1 bg-green-50 text-green-700 rounded-full text-xs hover:bg-green-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {{ question }}
          </button>
        </div>
      </div>

      <!-- 输入框 -->
      <form @submit.prevent="sendMessage" class="flex gap-3">
        <input 
          v-model="inputText"
          type="text" 
          placeholder="输入你的问题，比如：哪些零食适合儿童？" 
          class="flex-grow rounded-xl border-gray-300 focus:border-green-500 focus:ring-green-500 px-4 py-3 border bg-gray-50 focus:bg-white transition-colors"
          :disabled="isLoading"
          @keydown.enter.prevent="sendMessage"
        >
        <button 
          type="submit"
          :disabled="!inputText.trim() || isLoading"
          class="bg-green-500 text-white rounded-xl px-6 py-3 hover:bg-green-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors font-medium flex items-center space-x-2"
        >
          <span>发送</span>
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path>
          </svg>
        </button>
      </form>
    </div>
  </div>
</template>