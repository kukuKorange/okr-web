<template>
  <div class="space-y-0">
    <div
      v-for="(m, i) in milestones"
      :key="m.id"
      class="flex gap-3"
    >
      <div class="flex flex-col items-center">
        <div
          class="w-4 h-4 rounded-full border-2 flex-shrink-0"
          :class="m.completed_at
            ? 'bg-green-500 border-green-500'
            : 'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600'"
        />
        <div
          v-if="i < milestones.length - 1"
          class="w-0.5 flex-1 min-h-[24px]"
          :class="m.completed_at ? 'bg-green-300' : 'bg-gray-200 dark:bg-gray-700'"
        />
      </div>
      <div class="pb-4">
        <p class="text-sm font-medium" :class="m.completed_at ? 'text-green-600' : 'text-gray-700 dark:text-gray-200'">
          {{ m.title }}
        </p>
        <div class="flex items-center gap-2 text-xs text-gray-400 mt-0.5">
          <span>目标值：{{ m.target_value }}</span>
          <span>{{ m.target_date?.slice(0, 10) }}</span>
          <span v-if="m.completed_at" class="text-green-500">✓ 已达成</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ milestones: any[] }>()
</script>
