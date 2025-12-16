# 零食安全小卫士 (Snack Safety Web)

基于 Vue 3 + Vite 开发的零食安全评估网页应用。

## 功能特性

- 📸 **成分检测**：支持手动输入或模拟拍照扫描零食配料表。
- 🛡️ **风险评估**：基于成分分析健康风险，结合用户过敏源给出建议。
- 🔍 **食品查询**：内置常用零食数据库，快速查询安全信息。
- 🤖 **AI 助手**：智能回答食品安全相关问题。
- 👤 **个人档案**：定制化管理过敏源和健康状况。

## 快速开始

### 前置要求
- Node.js >= 16.0.0

### 安装
```bash
cd snack-safety-web
npm install
```

### 开发
```bash
npm run dev
```

### 构建
```bash
npm run build
```
构建产物将位于 `dist` 目录。

## 技术栈
- Vue 3 (Composition API)
- Vite
- Pinia (状态管理)
- Vue Router (路由)
- Tailwind CSS (样式)

## 目录结构
```
src/
├── components/   # 通用组件
├── router/       # 路由配置
├── stores/       # Pinia 状态管理
├── views/        # 页面视图
└── App.vue       # 根组件
```
