<template>
  <div class="page-container">
    <div class="px-4 pt-6 pb-4">
      <!-- Greeting -->
      <div class="mb-6">
        <h1 class="text-xl font-bold text-gray-800 dark:text-white">{{ greeting }}，{{ userStore.user?.nickname || '朋友' }}</h1>
        <p class="text-sm text-gray-400 mt-1">{{ todayStr }}</p>
      </div>

      <!-- Today's Habits Quick Check -->
      <div v-if="dashboard.habits?.length" class="card mb-4">
        <div class="section-title flex items-center justify-between">
          <span>今日打卡 ({{ dashboard.habits_done }}/{{ dashboard.habits_total }})</span>
        </div>
        <div class="flex gap-3 overflow-x-auto pb-2">
          <div
            v-for="h in dashboard.habits"
            :key="h.id"
            class="flex flex-col items-center min-w-[60px] cursor-pointer"
            @click="quickCheckIn(h)"
          >
            <div
              class="w-12 h-12 rounded-full flex items-center justify-center text-xl transition-all"
              :class="h.checked ? 'bg-green-100 scale-95' : 'bg-gray-100 dark:bg-gray-700'"
            >
              {{ h.checked ? '✅' : h.icon }}
            </div>
            <span class="text-xs mt-1 text-gray-500 dark:text-gray-400 truncate max-w-[60px]">{{ h.name }}</span>
          </div>
        </div>
      </div>

      <!-- Goals Progress -->
      <div v-if="dashboard.goals?.length" class="card mb-4">
        <div class="section-title">目标进展</div>
        <div class="space-y-3">
          <div
            v-for="g in dashboard.goals"
            :key="g.id"
            class="flex items-center gap-3 cursor-pointer"
            @click="$router.push(`/goals/${g.id}`)"
          >
            <span class="text-xl">{{ categoryIcon(g.category) }}</span>
            <div class="flex-1 min-w-0">
              <div class="flex items-center justify-between mb-1">
                <span class="text-sm font-medium text-gray-700 dark:text-gray-200 truncate">{{ g.title }}</span>
                <span class="text-xs text-primary-500 font-semibold ml-2">{{ Math.round(g.progress) }}%</span>
              </div>
              <ProgressBar :progress="g.progress" />
              <div class="flex justify-between mt-1">
                <span class="text-xs text-gray-400">{{ formatNumber(g.current_value) }} / {{ formatNumber(g.target_value) }} {{ g.unit }}</span>
                <span v-if="g.family_id" class="text-xs text-primary-400">👨‍👩‍👧 家庭</span>
              </div>
            </div>
          </div>
        </div>
        <van-button
          v-if="!dashboard.goals?.length"
          plain
          type="primary"
          size="small"
          block
          class="mt-2"
          @click="$router.push('/goals')"
        >
          创建第一个目标
        </van-button>
      </div>

      <!-- Projects (Feishu-style) -->
      <div v-if="dashboard.projects?.length" class="mb-4">
        <div class="section-title flex items-center justify-between">
          <span>项目看板</span>
          <span class="text-xs text-gray-400 cursor-pointer" @click="$router.push('/projects')">查看全部 →</span>
        </div>

        <!-- Summary Stats Row -->
        <div class="grid grid-cols-3 gap-2 mb-3">
          <div class="bg-white dark:bg-gray-800 rounded-lg px-3 py-2 text-center">
            <div class="text-lg font-bold text-gray-700 dark:text-gray-200">{{ projectSummary.total }}</div>
            <div class="text-[10px] text-gray-400">总任务</div>
          </div>
          <div class="bg-white dark:bg-gray-800 rounded-lg px-3 py-2 text-center">
            <div class="text-lg font-bold text-blue-500">{{ projectSummary.inProgress }}</div>
            <div class="text-[10px] text-gray-400">进行中</div>
          </div>
          <div class="bg-white dark:bg-gray-800 rounded-lg px-3 py-2 text-center">
            <div class="text-lg font-bold text-green-500">{{ projectSummary.done }}</div>
            <div class="text-[10px] text-gray-400">已完成</div>
          </div>
        </div>

        <!-- Project Cards -->
        <div class="space-y-2">
          <div
            v-for="p in dashboard.projects"
            :key="p.id"
            class="bg-white dark:bg-gray-800 rounded-xl overflow-hidden cursor-pointer active:scale-[0.99] transition-transform"
            @click="$router.push(`/projects/${p.id}`)"
          >
            <div class="flex">
              <!-- Left Accent Border -->
              <div class="w-1 shrink-0" :style="{ backgroundColor: p.color }"></div>
              <div class="flex-1 p-3">
                <!-- Title Row -->
                <div class="flex items-center justify-between mb-2">
                  <div class="flex items-center gap-2 min-w-0">
                    <span class="text-base">{{ p.icon }}</span>
                    <span class="text-sm font-semibold text-gray-800 dark:text-white truncate">{{ p.title }}</span>
                  </div>
                  <span class="text-xs font-bold tabular-nums" :style="{ color: p.color }">{{ Math.round(p.progress) }}%</span>
                </div>

                <!-- Stacked Status Bar -->
                <div class="flex h-2 rounded-full overflow-hidden bg-gray-100 dark:bg-gray-700 mb-2">
                  <div
                    v-if="p.task_stats?.done"
                    class="bg-green-400 transition-all duration-500"
                    :style="{ width: barWidth(p.task_stats.done, p.task_stats.total) }"
                  ></div>
                  <div
                    v-if="p.task_stats?.in_progress"
                    class="bg-blue-400 transition-all duration-500"
                    :style="{ width: barWidth(p.task_stats.in_progress, p.task_stats.total) }"
                  ></div>
                  <div
                    v-if="p.task_stats?.todo"
                    class="bg-gray-300 dark:bg-gray-600 transition-all duration-500"
                    :style="{ width: barWidth(p.task_stats.todo, p.task_stats.total) }"
                  ></div>
                </div>

                <!-- Status Legend + Deadline -->
                <div class="flex items-center justify-between">
                  <div class="flex items-center gap-3 text-[11px] text-gray-400">
                    <span class="flex items-center gap-1">
                      <span class="w-1.5 h-1.5 rounded-full bg-green-400 inline-block"></span>
                      {{ p.task_stats?.done || 0 }} 完成
                    </span>
                    <span class="flex items-center gap-1">
                      <span class="w-1.5 h-1.5 rounded-full bg-blue-400 inline-block"></span>
                      {{ p.task_stats?.in_progress || 0 }} 进行
                    </span>
                    <span class="flex items-center gap-1">
                      <span class="w-1.5 h-1.5 rounded-full bg-gray-300 inline-block"></span>
                      {{ p.task_stats?.todo || 0 }} 待办
                    </span>
                  </div>
                  <span v-if="p.deadline" class="text-[11px] font-medium" :class="deadlineClass(p.deadline)">
                    {{ deadlineText(p.deadline) }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Empty state if no goals or habits -->
      <EmptyState
        v-if="!dashboard.goals?.length && !dashboard.habits?.length && !dashboard.projects?.length && !loading"
        icon="🎯"
        title="开始你的第一步"
        description="创建一个目标、项目或习惯，开启你的成长之旅"
      >
        <div class="flex gap-3 mt-4 flex-wrap justify-center">
          <van-button size="small" type="primary" round color="#4f46e5" @click="$router.push('/goals')">创建目标</van-button>
          <van-button size="small" plain round @click="$router.push('/projects')">创建项目</van-button>
          <van-button size="small" plain round @click="$router.push('/habits')">添加习惯</van-button>
        </div>
      </EmptyState>

      <!-- Todos -->
      <div class="card mb-4" v-if="dashboard.todo_count || dashboard.overdue_count">
        <div class="section-title flex items-center justify-between">
          <span>待办事项</span>
          <van-button size="mini" plain @click="$router.push('/todos')">查看全部</van-button>
        </div>
        <div class="flex gap-4">
          <div class="flex items-center gap-2">
            <span class="text-2xl font-bold text-gray-700 dark:text-gray-200">{{ dashboard.todo_count }}</span>
            <span class="text-xs text-gray-400">待完成</span>
          </div>
          <div v-if="dashboard.overdue_count" class="flex items-center gap-2">
            <span class="text-2xl font-bold text-red-500">{{ dashboard.overdue_count }}</span>
            <span class="text-xs text-red-400">已逾期</span>
          </div>
        </div>
      </div>

      <!-- Recent Activities -->
      <div v-if="dashboard.activities?.length" class="card">
        <div class="section-title">最近动态</div>
        <div class="space-y-3">
          <div v-for="a in dashboard.activities" :key="a.id" class="flex items-start gap-2">
            <div class="w-6 h-6 rounded-full bg-primary-100 flex items-center justify-center text-xs mt-0.5">
              {{ a.user?.nickname?.[0] || '?' }}
            </div>
            <div class="flex-1 min-w-0">
              <p class="text-sm text-gray-600 dark:text-gray-300">{{ a.summary }}</p>
              <span class="text-xs text-gray-400">{{ relativeTime(a.created_at) }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useUserStore } from '@/stores/user'
import { getDashboard } from '@/api/stats'
import { checkIn } from '@/api/habit'
import { getGreeting, relativeTime } from '@/utils/date'
import { formatNumber, categoryIcon } from '@/utils/format'
import ProgressBar from '@/components/ProgressBar.vue'
import EmptyState from '@/components/EmptyState.vue'

const userStore = useUserStore()
const dashboard = ref<any>({})
const loading = ref(true)

const greeting = computed(() => getGreeting())
const todayStr = computed(() => {
  const d = new Date()
  const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  return `${d.getMonth() + 1}月${d.getDate()}日 ${days[d.getDay()]}`
})

const projectSummary = computed(() => {
  const projects = dashboard.value.projects || []
  let total = 0, inProgress = 0, done = 0
  for (const p of projects) {
    total += p.task_stats?.total || 0
    inProgress += p.task_stats?.in_progress || 0
    done += p.task_stats?.done || 0
  }
  return { total, inProgress, done }
})

function barWidth(count: number, total: number) {
  if (!total) return '0%'
  return Math.round((count / total) * 100) + '%'
}

function deadlineText(d: string) {
  if (!d) return ''
  const deadline = new Date(d)
  const now = new Date()
  const diffMs = deadline.getTime() - now.getTime()
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24))
  if (diffDays < 0) return `逾期 ${Math.abs(diffDays)} 天`
  if (diffDays === 0) return '今天截止'
  if (diffDays === 1) return '明天截止'
  if (diffDays <= 7) return `剩 ${diffDays} 天`
  return `${deadline.getMonth() + 1}/${deadline.getDate()} 截止`
}

function deadlineClass(d: string) {
  if (!d) return 'text-gray-400'
  const deadline = new Date(d)
  const diffDays = Math.ceil((deadline.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
  if (diffDays < 0) return 'text-red-500'
  if (diffDays <= 3) return 'text-orange-500'
  if (diffDays <= 7) return 'text-yellow-600'
  return 'text-gray-400'
}

onMounted(async () => {
  if (!userStore.user) await userStore.fetchProfile()
  try {
    const res: any = await getDashboard()
    dashboard.value = res.data
  } finally {
    loading.value = false
  }
})

async function quickCheckIn(habit: any) {
  if (habit.checked) return
  try {
    await checkIn(habit.id)
    habit.checked = true
    dashboard.value.habits_done++
  } catch {
    // handled by interceptor
  }
}
</script>
