<script setup>
import { RouterView } from 'vue-router'
import NavBar from '@/components/NavBar.vue'
</script>

<template>
  <div class="min-h-screen flex flex-col font-sans text-gray-900 bg-gray-50">
    <NavBar />
    <main class="flex-grow w-full max-w-4xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
      <RouterView />
    </main>
    <footer class="bg-white border-t border-gray-200 text-center py-6 text-sm text-gray-500 mt-auto">
      <p>&copy; 2025 零食安全小卫士. All rights reserved.</p>
    </footer>
  </div>
</template>
