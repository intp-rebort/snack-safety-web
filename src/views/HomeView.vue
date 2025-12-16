<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const userStore = useUserStore()

// 功能卡片数据
const features = [
  { 
    title: '成分检测', 
    desc: '拍照或输入成分，快速分析风险', 
    path: '/check', 
    icon: '🔍', 
    color: 'bg-green-500',
    hoverColor: 'hover:bg-green-600'
  },
  { 
    title: '食品查询', 
    desc: '海量零食数据库，一键查询', 
    path: '/search', 
    icon: '🍔', 
    color: 'bg-green-600',
    hoverColor: 'hover:bg-green-700'
  },
  { 
    title: 'AI 助手', 
    desc: '有疑问？问问零食安全小卫士', 
    path: '/chat', 
    icon: '🤖', 
    color: 'bg-green-700',
    hoverColor: 'hover:bg-green-800'
  },
  { 
    title: '个人档案', 
    desc: '定制专属的过敏源预警', 
    path: '/profile', 
    icon: '👤', 
    color: 'bg-green-800',
    hoverColor: 'hover:bg-green-900',
    requiresAuth: true
  },
]

// 零食安全知识库
const knowledgeBase = ref([
  {
    id: 1,
    title: '如何读懂食品配料表？',
    summary: '配料表是了解食品成分的重要途径，学会正确阅读可以帮助你做出更健康的选择。',
    content: '配料表按照含量从高到低排列，排在前面的成分含量最多。注意识别反式脂肪酸、高糖、高盐成分。',
    category: '基础知识',
    readTime: '3分钟',
    icon: '📋'
  },
  {
    id: 2,
    title: '儿童零食选择指南',
    summary: '为儿童选择安全、营养的零食，促进健康成长。',
    content: '选择低糖、低盐、无添加剂的天然食品。推荐坚果、水果、酸奶等健康零食。',
    category: '儿童健康',
    readTime: '5分钟',
    icon: '👶'
  },
  {
    id: 3,
    title: '食品添加剂安全解析',
    summary: '了解常见食品添加剂的作用和安全性，科学看待食品添加剂。',
    content: '合法使用的食品添加剂在规定用量内是安全的，但儿童应尽量减少摄入。',
    category: '安全知识',
    readTime: '4分钟',
    icon: '🔬'
  }
])

// 常见问题
const faqs = ref([
  {
    id: 1,
    question: '哪些零食适合糖尿病患者？',
    answer: '推荐选择无糖或低糖零食，如坚果、无糖酸奶、全麦饼干等。避免含糖饮料和高糖糕点。',
    category: '疾病饮食'
  },
  {
    id: 2,
    question: '如何判断零食是否过期？',
    answer: '查看包装上的生产日期和保质期，注意包装是否完整，食品是否有异味或变色。',
    category: '食品安全'
  },
  {
    id: 3,
    question: '孕妇可以吃哪些零食？',
    answer: '选择营养丰富、易消化的零食，如坚果、水果、酸奶。避免含咖啡因和高糖食品。',
    category: '特殊人群'
  }
])

// 最新动态
const latestNews = ref([
  {
    id: 1,
    title: '国家发布新版食品安全标准',
    summary: '2024年新版食品安全国家标准正式发布，对零食类食品提出更高要求。',
    date: '2024-01-15',
    type: '政策更新',
    icon: '📢'
  },
  {
    id: 2,
    title: '研究发现：适量坚果有益心血管健康',
    summary: '最新研究表明，每天适量食用坚果可以显著降低心血管疾病风险。',
    date: '2024-01-12',
    type: '健康资讯',
    icon: '💚'
  },
  {
    id: 3,
    title: '儿童零食市场迎来健康转型',
    summary: '越来越多的零食品牌开始推出低糖、低盐、无添加剂的儿童健康零食。',
    date: '2024-01-10',
    type: '行业动态',
    icon: '🏭'
  }
])

// 轮播图数据
const carouselItems = ref([
  {
    id: 1,
    title: '守护零食安全',
    subtitle: '让每一口零食都放心',
    description: '专业的成分分析，贴心的安全建议',
    image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Healthy%20snacks%20assortment%20with%20safety%20shield%20logo%2C%20green%20color%20scheme%2C%20modern%20clean%20design&image_size=landscape_16_9',
    buttonText: '立即体验'
  },
  {
    id: 2,
    title: 'AI智能助手',
    subtitle: '24小时在线解答',
    description: '专业营养师知识，智能问答服务',
    image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=AI%20assistant%20chatbot%20for%20food%20safety%2C%20green%20theme%2C%20modern%20UI%20design%2C%20friendly%20character&image_size=landscape_16_9',
    buttonText: '咨询助手'
  },
  {
    id: 3,
    title: '科学饮食指导',
    subtitle: '个性化健康建议',
    description: '基于个人情况，定制专属方案',
    image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Personalized%20nutrition%20plan%2C%20healthy%20food%20selection%2C%20green%20theme%2C%20modern%20design&image_size=landscape_16_9',
    buttonText: '查看方案'
  }
])

const currentSlide = ref(0)

/**
 * 导航到功能页面
 * @param {string} path - 路由路径
 * @param {boolean} requiresAuth - 是否需要认证
 */
function navigateToFeature(path, requiresAuth = false) {
  if (requiresAuth && !userStore.isLoggedIn) {
    router.push('/login')
    return
  }
  router.push(path)
}

/**
 * 跳转到知识详情页
 * @param {Object} knowledge - 知识条目
 */
function viewKnowledgeDetail(knowledge) {
  // 这里可以实现跳转到详情页的逻辑
  console.log('查看知识详情:', knowledge.title)
}

/**
 * 切换轮播图
 * @param {number} index - 目标索引
 */
function changeSlide(index) {
  currentSlide.value = index
}

/**
 * 自动轮播
 */
function autoSlide() {
  setInterval(() => {
    currentSlide.value = (currentSlide.value + 1) % carouselItems.value.length
  }, 5000)
}

onMounted(() => {
  autoSlide()
})
</script>

<template>
  <div class="space-y-8">
    <!-- 轮播图区域 -->
    <div class="relative bg-gradient-to-r from-green-400 to-green-600 rounded-xl shadow-lg overflow-hidden">
      <div class="relative h-64 md:h-80">
        <div 
          v-for="(item, index) in carouselItems" 
          :key="item.id"
          :class="['absolute inset-0 transition-opacity duration-500', currentSlide === index ? 'opacity-100' : 'opacity-0']"
        >
          <div class="flex items-center justify-between h-full px-8 py-12">
            <div class="text-white max-w-md">
              <h1 class="text-3xl md:text-4xl font-bold mb-2">{{ item.title }}</h1>
              <h2 class="text-xl md:text-2xl mb-4 opacity-90">{{ item.subtitle }}</h2>
              <p class="text-lg mb-6 opacity-80">{{ item.description }}</p>
              <button 
                @click="navigateToFeature(item.id === 1 ? '/check' : item.id === 2 ? '/chat' : '/profile')"
                class="bg-white text-green-600 px-6 py-3 rounded-lg font-medium hover:bg-green-50 transition-colors shadow-lg"
              >
                {{ item.buttonText }}
              </button>
            </div>
            <div class="hidden md:block">
              <img 
                :src="item.image" 
                :alt="item.title"
                class="w-64 h-48 object-cover rounded-lg shadow-xl"
              >
            </div>
          </div>
        </div>
      </div>
      
      <!-- 轮播指示器 -->
      <div class="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
        <button
          v-for="(item, index) in carouselItems"
          :key="index"
          @click="changeSlide(index)"
          :class="[
            'w-3 h-3 rounded-full transition-colors',
            currentSlide === index ? 'bg-white' : 'bg-white bg-opacity-50'
          ]"
        ></button>
      </div>
    </div>

    <!-- 功能卡片区域 -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <div 
        v-for="feature in features" 
        :key="feature.title"
        @click="navigateToFeature(feature.path, feature.requiresAuth)"
        class="bg-white rounded-xl shadow-md p-6 cursor-pointer hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 flex flex-col items-center text-center group"
      >
        <div :class="[feature.color, feature.hoverColor, 'w-16 h-16 rounded-full flex items-center justify-center text-3xl text-white shadow-lg mb-4 transition-colors']">
          {{ feature.icon }}
        </div>
        <h3 class="text-xl font-bold text-gray-800 mb-2 group-hover:text-green-600 transition-colors">{{ feature.title }}</h3>
        <p class="text-gray-600">{{ feature.desc }}</p>
      </div>
    </div>

    <!-- 知识库、FAQ、最新动态三栏布局 -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <!-- 零食安全知识 -->
      <div class="bg-white rounded-xl shadow-md overflow-hidden">
        <div class="bg-green-500 p-4">
          <h2 class="text-xl font-bold text-white flex items-center">
            <span class="mr-2">📚</span>
            零食安全知识
          </h2>
        </div>
        <div class="p-4 space-y-4">
          <div 
            v-for="knowledge in knowledgeBase" 
            :key="knowledge.id"
            @click="viewKnowledgeDetail(knowledge)"
            class="border-l-4 border-green-200 pl-4 hover:bg-green-50 p-3 rounded-r-lg cursor-pointer transition-colors"
          >
            <div class="flex items-start space-x-2">
              <span class="text-green-600">{{ knowledge.icon }}</span>
              <div class="flex-1">
                <h4 class="font-medium text-gray-800 mb-1">{{ knowledge.title }}</h4>
                <p class="text-sm text-gray-600 mb-2">{{ knowledge.summary }}</p>
                <div class="flex items-center justify-between text-xs text-gray-500">
                  <span class="bg-green-100 text-green-700 px-2 py-1 rounded">{{ knowledge.category }}</span>
                  <span>阅读时间：{{ knowledge.readTime }}</span>
                </div>
              </div>
            </div>
          </div>
          <button class="w-full text-green-600 hover:text-green-700 font-medium py-2 transition-colors">
            查看更多知识 →
          </button>
        </div>
      </div>

      <!-- 常见问题 -->
      <div class="bg-white rounded-xl shadow-md overflow-hidden">
        <div class="bg-green-600 p-4">
          <h2 class="text-xl font-bold text-white flex items-center">
            <span class="mr-2">❓</span>
            常见问题
          </h2>
        </div>
        <div class="p-4 space-y-4">
          <div 
            v-for="faq in faqs" 
            :key="faq.id"
            class="border-b border-gray-100 pb-4 last:border-b-0 last:pb-0"
          >
            <h4 class="font-medium text-gray-800 mb-2 flex items-start">
              <span class="text-green-500 mr-2">Q:</span>
              {{ faq.question }}
            </h4>
            <p class="text-sm text-gray-600 pl-6">
              <span class="text-green-500 mr-2">A:</span>
              {{ faq.answer }}
            </p>
            <div class="mt-2">
              <span class="bg-green-100 text-green-700 px-2 py-1 rounded text-xs">{{ faq.category }}</span>
            </div>
          </div>
          <button class="w-full text-green-600 hover:text-green-700 font-medium py-2 transition-colors">
            查看更多问题 →
          </button>
        </div>
      </div>

      <!-- 最新动态 -->
      <div class="bg-white rounded-xl shadow-md overflow-hidden">
        <div class="bg-green-700 p-4">
          <h2 class="text-xl font-bold text-white flex items-center">
            <span class="mr-2">📰</span>
            最新动态
          </h2>
        </div>
        <div class="p-4 space-y-4">
          <div 
            v-for="news in latestNews" 
            :key="news.id"
            class="border-l-4 border-green-300 pl-4 hover:bg-green-50 p-3 rounded-r-lg transition-colors"
          >
            <div class="flex items-start space-x-2">
              <span class="text-green-600">{{ news.icon }}</span>
              <div class="flex-1">
                <h4 class="font-medium text-gray-800 mb-1">{{ news.title }}</h4>
                <p class="text-sm text-gray-600 mb-2">{{ news.summary }}</p>
                <div class="flex items-center justify-between text-xs text-gray-500">
                  <span class="bg-green-100 text-green-700 px-2 py-1 rounded">{{ news.type }}</span>
                  <span>{{ news.date }}</span>
                </div>
              </div>
            </div>
          </div>
          <button class="w-full text-green-600 hover:text-green-700 font-medium py-2 transition-colors">
            查看更多动态 →
          </button>
        </div>
      </div>
    </div>

    <!-- 安全提醒 -->
    <div class="bg-yellow-50 border-l-4 border-yellow-400 p-6 rounded-r-lg">
      <div class="flex items-start">
        <div class="flex-shrink-0">
          <span class="text-yellow-400 text-xl">⚠️</span>
        </div>
        <div class="ml-3">
          <h3 class="text-lg font-medium text-yellow-800 mb-2">重要提醒</h3>
          <p class="text-yellow-700 mb-2">
            本应用提供的评估结果仅供参考，不能替代专业医疗建议。
          </p>
          <p class="text-yellow-700">
            如有严重过敏史或特殊健康状况，请务必仔细阅读产品包装或咨询专业医生。
          </p>
        </div>
      </div>
    </div>

    <!-- 统计信息 -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
      <div class="bg-white rounded-xl shadow-md p-6 text-center">
        <div class="text-3xl font-bold text-green-600 mb-2">10,000+</div>
        <div class="text-gray-600">食品数据库</div>
      </div>
      <div class="bg-white rounded-xl shadow-md p-6 text-center">
        <div class="text-3xl font-bold text-green-600 mb-2">50+</div>
        <div class="text-gray-600">安全指标</div>
      </div>
      <div class="bg-white rounded-xl shadow-md p-6 text-center">
        <div class="text-3xl font-bold text-green-600 mb-2">24/7</div>
        <div class="text-gray-600">AI助手在线</div>
      </div>
      <div class="bg-white rounded-xl shadow-md p-6 text-center">
        <div class="text-3xl font-bold text-green-600 mb-2">99%</div>
        <div class="text-gray-600">用户满意度</div>
      </div>
    </div>
  </div>
</template>