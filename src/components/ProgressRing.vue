<template>
  <div class="progress-ring-wrapper" :style="{ width: size + 'px', height: size + 'px' }">
    <svg :width="size" :height="size" :viewBox="`0 0 ${size} ${size}`">
      <circle
        :cx="center" :cy="center" :r="radius"
        fill="none" :stroke="trackColor" :stroke-width="strokeWidth"
      />
      <circle
        :cx="center" :cy="center" :r="radius"
        fill="none" :stroke="activeColor" :stroke-width="strokeWidth"
        stroke-linecap="round"
        :stroke-dasharray="circumference"
        :stroke-dashoffset="dashOffset"
        class="progress-circle"
        :style="{ transform: `rotate(-90deg)`, transformOrigin: 'center' }"
      />
    </svg>
    <div class="progress-ring-text">
      <span class="text-2xl font-bold" :style="{ color: textColor }">{{ Math.round(progress) }}</span>
      <span class="text-xs opacity-70" :style="{ color: textColor }">%</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  progress: number
  size?: number
  strokeWidth?: number
  activeColor?: string
  trackColor?: string
  textColor?: string
}>(), {
  size: 120,
  strokeWidth: 8,
  activeColor: '#818cf8',
  trackColor: 'rgba(255,255,255,0.2)',
  textColor: '#ffffff',
})

const center = computed(() => props.size / 2)
const radius = computed(() => (props.size - props.strokeWidth) / 2)
const circumference = computed(() => 2 * Math.PI * radius.value)
const dashOffset = computed(() => circumference.value * (1 - Math.min(props.progress, 100) / 100))
</script>

<style scoped>
.progress-ring-wrapper {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.progress-ring-text {
  position: absolute;
  display: flex;
  align-items: baseline;
  gap: 2px;
}
.progress-circle {
  transition: stroke-dashoffset 0.6s ease;
}
</style>
