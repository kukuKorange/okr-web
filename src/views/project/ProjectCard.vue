<template>
  <div
    class="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border-l-[3px] cursor-pointer active:scale-[0.98] transition-transform"
    :style="{ borderLeftColor: project.color }"
    @click="$emit('click')"
  >
    <div class="flex items-start gap-3">
      <div class="text-2xl w-10 h-10 rounded-lg flex items-center justify-center" :style="{ backgroundColor: project.color + '15' }">
        {{ project.icon }}
      </div>
      <div class="flex-1 min-w-0">
        <div class="flex items-center justify-between">
          <h3 class="font-semibold text-gray-800 dark:text-white truncate">{{ project.title }}</h3>
          <span class="text-xs px-2 py-0.5 rounded-full whitespace-nowrap" :class="statusClass(project.status)">
            {{ statusLabel(project.status) }}
          </span>
        </div>
        <p v-if="project.description" class="text-xs text-gray-400 mt-1 truncate">{{ project.description }}</p>

        <div class="mt-2">
          <div class="flex items-center justify-between text-xs text-gray-400 mb-1">
            <span>{{ project.task_stats?.done || 0 }} / {{ project.task_stats?.total || 0 }} 任务</span>
            <span class="font-semibold" :style="{ color: project.color }">{{ Math.round(project.progress || 0) }}%</span>
          </div>
          <ProgressBar :progress="project.progress || 0" :color="project.color" />
        </div>

        <div class="flex items-center gap-3 mt-2 text-xs text-gray-400 flex-wrap">
          <span v-if="project.task_stats?.in_progress" class="flex items-center gap-1">
            <span class="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
            {{ project.task_stats.in_progress }} 进行中
          </span>
          <span v-if="project.deadline" :class="isOverdue(project.deadline) ? 'text-red-400' : ''">
            截止 {{ project.deadline.slice(0, 10) }}
          </span>
          <span class="flex items-center gap-1">
            <span class="w-1.5 h-1.5 rounded-full" :class="priorityDot(project.priority)"></span>
            {{ ['', '低', '中', '高'][project.priority] }}优先级
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import ProgressBar from '@/components/ProgressBar.vue'

defineProps<{ project: any }>()
defineEmits(['click'])

function statusLabel(s: string) {
  const labels: Record<string, string> = {
    to_discuss: '待讨论',
    pending: '待启动',
    planning: '规划中',
    in_progress: '进行中',
    completed: '已完成',
    archived: '已归档',
  }
  return labels[s] || s
}

function statusClass(s: string) {
  const classes: Record<string, string> = {
    to_discuss: 'bg-purple-50 text-purple-600',
    pending: 'bg-amber-50 text-amber-600',
    planning: 'bg-gray-100 text-gray-500',
    in_progress: 'bg-blue-50 text-blue-600',
    completed: 'bg-green-50 text-green-600',
    archived: 'bg-gray-100 text-gray-400',
  }
  return classes[s] || ''
}

function priorityDot(p: number) {
  return ['', 'bg-gray-300', 'bg-yellow-400', 'bg-red-400'][p]
}

function isOverdue(d: string) {
  if (!d) return false
  return new Date(d) < new Date()
}
</script>
