<template>
  <div class="w-full rounded-full h-2 overflow-hidden" :style="{ backgroundColor: trackColor }">
    <div
      class="h-full rounded-full transition-all duration-500 ease-out"
      :style="{ width: Math.min(progress, 100) + '%', backgroundColor: barColor }"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  progress: number
  color?: string
  trackColor?: string
}>(), {
  color: '',
  trackColor: '#e5e7eb',
})

const barColor = computed(() => {
  if (props.color) return props.color
  if (props.progress >= 100) return '#10b981'
  if (props.progress >= 60) return '#4f46e5'
  if (props.progress >= 30) return '#f59e0b'
  return '#6366f1'
})
</script>
