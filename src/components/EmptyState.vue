<template>
  <div class="flex flex-col items-center justify-center py-12 px-4">
    <div class="text-5xl mb-4">{{ icon }}</div>
    <h3 class="text-base font-semibold text-gray-600 dark:text-gray-300">{{ title }}</h3>
    <p class="text-sm text-gray-400 mt-1 text-center max-w-[240px]">{{ description }}</p>
    <slot />
  </div>
</template>

<script setup lang="ts">
defineProps<{
  icon: string
  title: string
  description?: string
}>()
</script>
