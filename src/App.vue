<template>
  <div :class="{ dark: isDark }" class="app-root">
    <router-view />
    <van-tabbar
      v-if="showTabbar"
      v-model="activeTab"
      :fixed="true"
      :safe-area-inset-bottom="true"
      active-color="#4f46e5"
      inactive-color="#9ca3af"
    >
      <van-tabbar-item name="home" icon="home-o" to="/home">首页</van-tabbar-item>
      <van-tabbar-item name="goals" icon="aim" to="/goals">目标</van-tabbar-item>
      <van-tabbar-item name="projects" icon="orders-o" to="/projects">项目</van-tabbar-item>
      <van-tabbar-item name="habits" icon="fire-o" to="/habits">习惯</van-tabbar-item>
      <van-tabbar-item name="me" icon="contact" to="/me">我的</van-tabbar-item>
    </van-tabbar>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useAppStore } from '@/stores/app'

const route = useRoute()
const appStore = useAppStore()
const activeTab = ref('home')

const isDark = computed(() => appStore.darkMode)

const showTabbar = computed(() => {
  const noTabRoutes = ['/login', '/register']
  return !noTabRoutes.includes(route.path)
})

watch(
  () => route.path,
  (path) => {
    if (path.startsWith('/home')) activeTab.value = 'home'
    else if (path.startsWith('/goals')) activeTab.value = 'goals'
    else if (path.startsWith('/projects')) activeTab.value = 'projects'
    else if (path.startsWith('/habits')) activeTab.value = 'habits'
    else if (path.startsWith('/me')) activeTab.value = 'me'
  },
  { immediate: true }
)
</script>

<style>
.app-root {
  min-height: 100vh;
}
</style>
