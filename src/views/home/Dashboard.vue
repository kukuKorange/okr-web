<template>
  <div class="page-container">
    <div class="px-4 pt-6 pb-4">
      <!-- Greeting -->
      <div class="mb-6">
        <h1 class="text-xl font-bold text-gray-800 dark:text-white">{{ greeting }}，{{ userStore.user?.nickname || '朋友' }}</h1>
        <p class="text-sm text-gray-400 mt-1">{{ todayStr }}</p>
      </div>

      <!-- ============ Project Dashboard Panel ============ -->
      <div v-if="ps.total_projects || dashboard.projects?.length" class="mb-4">
        <div class="section-title flex items-center justify-between">
          <span>项目仪表盘</span>
          <span class="text-xs text-gray-400 cursor-pointer" @click="$router.push('/projects')">全部项目 →</span>
        </div>

        <!-- Rate Metrics: 完成率 / 进行中率 / 逾期率 -->
        <div class="grid grid-cols-3 gap-2 mb-3">
          <div class="rate-card">
            <div class="rate-ring">
              <svg viewBox="0 0 36 36" class="w-11 h-11">
                <circle cx="18" cy="18" r="14" fill="none" stroke-width="3" class="stroke-gray-100 dark:stroke-gray-700" />
                <circle cx="18" cy="18" r="14" fill="none" stroke-width="3" stroke-linecap="round"
                  class="rate-arc" :style="{ stroke: '#10b981', strokeDasharray: arcDash(doneRate) }" />
                <text x="18" y="19" text-anchor="middle" dominant-baseline="central"
                  class="fill-green-600 text-[8px] font-bold">{{ doneRate }}%</text>
              </svg>
            </div>
            <div class="rate-info">
              <span class="rate-label">完成率</span>
              <span class="rate-detail text-green-600">{{ ps.tasks_done || 0 }}/{{ ps.total_tasks || 0 }}</span>
            </div>
          </div>
          <div class="rate-card">
            <div class="rate-ring">
              <svg viewBox="0 0 36 36" class="w-11 h-11">
                <circle cx="18" cy="18" r="14" fill="none" stroke-width="3" class="stroke-gray-100 dark:stroke-gray-700" />
                <circle cx="18" cy="18" r="14" fill="none" stroke-width="3" stroke-linecap="round"
                  class="rate-arc" :style="{ stroke: '#3b82f6', strokeDasharray: arcDash(progressRate) }" />
                <text x="18" y="19" text-anchor="middle" dominant-baseline="central"
                  class="fill-blue-600 text-[8px] font-bold">{{ progressRate }}%</text>
              </svg>
            </div>
            <div class="rate-info">
              <span class="rate-label">进行中</span>
              <span class="rate-detail text-blue-600">{{ ps.tasks_in_progress || 0 }} 个任务</span>
            </div>
          </div>
          <div class="rate-card" :class="overdueRate > 0 ? 'ring-1 ring-red-100' : ''">
            <div class="rate-ring">
              <svg viewBox="0 0 36 36" class="w-11 h-11">
                <circle cx="18" cy="18" r="14" fill="none" stroke-width="3" class="stroke-gray-100 dark:stroke-gray-700" />
                <circle cx="18" cy="18" r="14" fill="none" stroke-width="3" stroke-linecap="round"
                  class="rate-arc" :style="{ stroke: overdueRate > 0 ? '#ef4444' : '#d1d5db', strokeDasharray: arcDash(overdueRate) }" />
                <text x="18" y="19" text-anchor="middle" dominant-baseline="central"
                  :class="overdueRate > 0 ? 'fill-red-500' : 'fill-gray-400'" class="text-[8px] font-bold">{{ overdueRate }}%</text>
              </svg>
            </div>
            <div class="rate-info">
              <span class="rate-label">逾期率</span>
              <span class="rate-detail" :class="overdueRate > 0 ? 'text-red-500' : 'text-gray-400'">{{ ps.overdue_tasks_count || 0 }} 个逾期</span>
            </div>
          </div>
        </div>

        <!-- Urgent Tasks List -->
        <div v-if="dashboard.upcoming_tasks?.length" class="bg-white dark:bg-gray-800 rounded-xl overflow-hidden mb-3">
          <div class="flex items-center justify-between px-3 pt-3 pb-1">
            <div class="flex items-center gap-2">
              <span class="text-xs font-semibold text-gray-700 dark:text-gray-200">未完成任务</span>
              <span class="text-[10px] px-1.5 py-0.5 rounded-full bg-indigo-50 text-indigo-600 font-semibold">
                {{ dashboard.upcoming_tasks.length }}
              </span>
            </div>
          </div>
          <div class="divide-y divide-gray-50 dark:divide-gray-700">
            <div
              v-for="t in dashboard.upcoming_tasks"
              :key="t.id"
              class="flex items-center gap-3 px-3 py-2.5 cursor-pointer active:bg-gray-50 dark:active:bg-gray-750 transition-colors"
              @click="$router.push(`/projects/${t.project_id}`)"
            >
              <!-- Priority indicator -->
              <div class="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0"
                :class="priorityBg(t.priority)">
                {{ priorityChar(t.priority) }}
              </div>
              <!-- Task info -->
              <div class="flex-1 min-w-0">
                <p class="text-sm text-gray-800 dark:text-gray-200 truncate font-medium">{{ t.title }}</p>
                <div class="flex items-center gap-1 mt-0.5">
                  <span class="w-1.5 h-1.5 rounded-full flex-shrink-0" :style="{ backgroundColor: t.project_color || '#6b7280' }"></span>
                  <span class="text-[11px] text-gray-400 truncate">{{ t.project_icon }} {{ t.project_title }}</span>
                </div>
              </div>
              <!-- Status + Deadline -->
              <div class="flex flex-col items-end gap-1 flex-shrink-0">
                <span class="text-[10px] px-1.5 py-0.5 rounded-full font-medium" :class="taskStatusBadge(t.status)">
                  {{ taskStatusLabel(t.status) }}
                </span>
                <span v-if="t.due_date" class="text-[10px] font-semibold" :class="deadlineClass(t.due_date)">
                  {{ deadlineText(t.due_date) }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- Project Status Distribution -->
        <div class="bg-white dark:bg-gray-800 rounded-xl p-3 mb-3">
          <div class="flex items-center justify-between mb-2">
            <span class="text-xs font-semibold text-gray-500 dark:text-gray-400">项目状态分布</span>
            <span class="text-[10px] text-gray-400">{{ ps.total_projects || 0 }} 个项目</span>
          </div>
          <div class="flex h-2.5 rounded-full overflow-hidden bg-gray-100 dark:bg-gray-700 mb-2" v-if="ps.total_projects">
            <div v-for="seg in statusSegments" :key="seg.key" class="transition-all duration-700"
              :style="{ width: seg.width, backgroundColor: seg.color }" />
          </div>
          <div class="flex flex-wrap gap-x-3 gap-y-1">
            <div v-for="seg in statusSegments" :key="seg.key" class="flex items-center gap-1" v-show="seg.count > 0">
              <span class="w-2 h-2 rounded-full" :style="{ backgroundColor: seg.color }"></span>
              <span class="text-[11px] text-gray-500 dark:text-gray-400">{{ seg.label }} {{ seg.count }}</span>
            </div>
          </div>
        </div>

        <!-- Active Project Cards -->
        <div class="space-y-2">
          <div
            v-for="p in dashboard.projects"
            :key="p.id"
            class="bg-white dark:bg-gray-800 rounded-xl overflow-hidden cursor-pointer active:scale-[0.99] transition-transform"
            @click="$router.push(`/projects/${p.id}`)"
          >
            <div class="flex">
              <div class="w-1 shrink-0" :style="{ backgroundColor: p.color }"></div>
              <div class="flex-1 px-3 py-2.5">
                <div class="flex items-center justify-between mb-1.5">
                  <div class="flex items-center gap-2 min-w-0">
                    <span class="text-base">{{ p.icon }}</span>
                    <span class="text-sm font-semibold text-gray-800 dark:text-white truncate">{{ p.title }}</span>
                    <span class="text-[10px] px-1.5 py-0.5 rounded-full whitespace-nowrap" :class="projectStatusBadge(p.status)">
                      {{ projectStatusLabel(p.status) }}
                    </span>
                  </div>
                  <span class="text-xs font-bold tabular-nums" :style="{ color: p.color }">{{ Math.round(p.progress) }}%</span>
                </div>
                <div class="flex h-1.5 rounded-full overflow-hidden bg-gray-100 dark:bg-gray-700">
                  <div class="rounded-full transition-all duration-500"
                    :style="{ width: barWidth(p.task_stats?.done, p.task_stats?.total), backgroundColor: p.color }" />
                </div>
                <div class="flex items-center justify-between mt-1.5 text-[10px] text-gray-400">
                  <span>{{ p.task_stats?.done || 0 }}/{{ p.task_stats?.total || 0 }} 任务</span>
                  <span v-if="p.deadline" :class="deadlineClass(p.deadline)">{{ deadlineText(p.deadline) }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ============ Today's Habits ============ -->
      <div v-if="dashboard.habits?.length" class="card mb-4">
        <div class="section-title flex items-center justify-between">
          <span>今日打卡 ({{ dashboard.habits_done }}/{{ dashboard.habits_total }})</span>
        </div>
        <div class="flex gap-3 overflow-x-auto pb-2">
          <div v-for="h in dashboard.habits" :key="h.id"
            class="flex flex-col items-center min-w-[60px] cursor-pointer" @click="quickCheckIn(h)">
            <div class="w-12 h-12 rounded-full flex items-center justify-center text-xl transition-all"
              :class="h.checked ? 'bg-green-100 scale-95' : 'bg-gray-100 dark:bg-gray-700'">
              {{ h.checked ? '✅' : h.icon }}
            </div>
            <span class="text-xs mt-1 text-gray-500 dark:text-gray-400 truncate max-w-[60px]">{{ h.name }}</span>
          </div>
        </div>
      </div>

      <!-- ============ Goals Progress ============ -->
      <div v-if="dashboard.goals?.length" class="card mb-4">
        <div class="section-title">目标进展</div>
        <div class="space-y-3">
          <div v-for="g in dashboard.goals" :key="g.id"
            class="flex items-center gap-3 cursor-pointer" @click="$router.push(`/goals/${g.id}`)">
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
      </div>

      <!-- Empty state -->
      <EmptyState
        v-if="!dashboard.goals?.length && !dashboard.habits?.length && !ps.total_projects && !dashboard.projects?.length && !loading"
        icon="🎯" title="开始你的第一步" description="创建一个目标、项目或习惯，开启你的成长之旅">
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

const ps = computed(() => dashboard.value.project_summary || {})

const doneRate = computed(() => {
  const t = ps.value.total_tasks || 0
  if (!t) return 0
  return Math.round(((ps.value.tasks_done || 0) / t) * 100)
})

const progressRate = computed(() => {
  const t = ps.value.total_tasks || 0
  if (!t) return 0
  return Math.round(((ps.value.tasks_in_progress || 0) / t) * 100)
})

const overdueRate = computed(() => {
  const t = ps.value.total_tasks || 0
  if (!t) return 0
  return Math.round(((ps.value.overdue_tasks_count || 0) / t) * 100)
})

const circumference = 2 * Math.PI * 14

function arcDash(rate: number) {
  const r = Math.min(rate, 100) / 100
  return `${circumference * r} ${circumference * (1 - r)}`
}

const statusMeta: Record<string, { label: string; color: string }> = {
  to_discuss:  { label: '待讨论', color: '#a78bfa' },
  pending:     { label: '待启动', color: '#f59e0b' },
  planning:    { label: '规划中', color: '#6b7280' },
  in_progress: { label: '开发中', color: '#3b82f6' },
  completed:   { label: '已完成', color: '#10b981' },
}

const statusSegments = computed(() => {
  const counts = ps.value.status_counts || {}
  const total = ps.value.total_projects || 1
  return Object.entries(statusMeta).map(([key, meta]) => ({
    key,
    label: meta.label,
    color: meta.color,
    count: counts[key] || 0,
    width: `${Math.max(((counts[key] || 0) / total) * 100, counts[key] ? 4 : 0)}%`,
  }))
})

function barWidth(count: number | undefined, total: number | undefined) {
  if (!total || !count) return '0%'
  return Math.round((count / total) * 100) + '%'
}

function priorityBg(p: number) {
  return {
    3: 'bg-red-50 text-red-600',
    2: 'bg-amber-50 text-amber-600',
    1: 'bg-gray-100 text-gray-500',
  }[p] || 'bg-gray-100 text-gray-500'
}

function priorityChar(p: number) {
  return { 3: 'P0', 2: 'P1', 1: 'P2' }[p] || 'P2'
}

function taskStatusLabel(s: string) {
  return { todo: '待办', in_progress: '进行中', done: '已完成' }[s] || s
}

function taskStatusBadge(s: string) {
  return {
    todo: 'bg-gray-100 text-gray-600',
    in_progress: 'bg-blue-50 text-blue-600',
    done: 'bg-green-50 text-green-600',
  }[s] || 'bg-gray-100 text-gray-500'
}

function projectStatusLabel(s: string) {
  return statusMeta[s]?.label || s
}

function projectStatusBadge(s: string) {
  const map: Record<string, string> = {
    to_discuss: 'bg-purple-50 text-purple-600',
    pending: 'bg-amber-50 text-amber-600',
    planning: 'bg-gray-100 text-gray-500',
    in_progress: 'bg-blue-50 text-blue-600',
    completed: 'bg-green-50 text-green-600',
  }
  return map[s] || 'bg-gray-100 text-gray-500'
}

function deadlineText(d: string) {
  if (!d) return ''
  const deadline = new Date(d)
  const diffDays = Math.ceil((deadline.getTime() - Date.now()) / 86400000)
  if (diffDays < 0) return `逾期${Math.abs(diffDays)}天`
  if (diffDays === 0) return '今天截止'
  if (diffDays === 1) return '明天截止'
  if (diffDays <= 7) return `剩${diffDays}天`
  return `${deadline.getMonth() + 1}/${deadline.getDate()}`
}

function deadlineClass(d: string) {
  if (!d) return 'text-gray-400'
  const diffDays = Math.ceil((new Date(d).getTime() - Date.now()) / 86400000)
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

<style scoped>
.rate-card {
  @apply bg-white dark:bg-gray-800 rounded-xl p-2.5 flex items-center gap-2;
}
.rate-ring {
  @apply flex-shrink-0;
}
.rate-info {
  @apply flex flex-col min-w-0;
}
.rate-label {
  @apply text-[11px] font-semibold text-gray-600 dark:text-gray-300;
}
.rate-detail {
  @apply text-[10px] font-medium mt-0.5;
}
.rate-arc {
  stroke-dashoffset: 0;
  transform: rotate(-90deg);
  transform-origin: 50% 50%;
  transition: stroke-dasharray 0.8s ease;
}
</style>
