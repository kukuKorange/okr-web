<template>
  <span v-if="count > 0" class="inline-flex items-center gap-0.5 text-xs font-semibold px-1.5 py-0.5 rounded-full"
    :class="badgeClass"
  >
    🔥 {{ count }}天
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ count: number }>()

const badgeClass = computed(() => {
  if (props.count >= 30) return 'bg-red-100 text-red-600'
  if (props.count >= 7) return 'bg-orange-100 text-orange-600'
  return 'bg-yellow-100 text-yellow-600'
})
</script>
