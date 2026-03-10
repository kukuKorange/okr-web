<template>
  <div class="page-container">
    <div class="px-4 pt-4">
      <div class="flex items-center justify-between mb-4">
        <h1 class="text-lg font-bold text-gray-800 dark:text-white">我的项目</h1>
        <van-button icon="plus" type="primary" size="small" round color="#4f46e5" @click="showCreate = true">
          新建
        </van-button>
      </div>

      <van-tabs v-model:active="activeTab" shrink @change="loadProjects">
        <van-tab title="全部" name="" />
        <van-tab title="进行中" name="in_progress" />
        <van-tab title="规划中" name="planning" />
        <van-tab title="已完成" name="completed" />
      </van-tabs>
    </div>

    <van-pull-refresh v-model="refreshing" @refresh="onRefresh">
      <div class="px-4 mt-3 space-y-3">
        <div
          v-for="p in projectStore.projects"
          :key="p.id"
          class="card cursor-pointer active:scale-[0.98] transition-transform"
          @click="$router.push(`/projects/${p.id}`)"
        >
          <div class="flex items-start gap-3">
            <div class="text-2xl w-10 h-10 rounded-lg flex items-center justify-center" :style="{ backgroundColor: p.color + '15' }">
              {{ p.icon }}
            </div>
            <div class="flex-1 min-w-0">
              <div class="flex items-center justify-between">
                <h3 class="font-semibold text-gray-800 dark:text-white truncate">{{ p.title }}</h3>
                <span class="text-xs px-2 py-0.5 rounded-full" :class="statusClass(p.status)">
                  {{ statusLabel(p.status) }}
                </span>
              </div>
              <p v-if="p.description" class="text-xs text-gray-400 mt-1 line-clamp-1">{{ p.description }}</p>

              <!-- Progress -->
              <div class="mt-2">
                <div class="flex items-center justify-between text-xs text-gray-400 mb-1">
                  <span>{{ p.task_stats?.done || 0 }} / {{ p.task_stats?.total || 0 }} 任务</span>
                  <span class="font-semibold" :style="{ color: p.color }">{{ Math.round(p.progress) }}%</span>
                </div>
                <ProgressBar :progress="p.progress" :color="p.color" />
              </div>

              <!-- Meta -->
              <div class="flex items-center gap-3 mt-2 text-xs text-gray-400">
                <span v-if="p.task_stats?.in_progress" class="flex items-center gap-1">
                  <span class="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
                  {{ p.task_stats.in_progress }} 进行中
                </span>
                <span v-if="p.deadline" :class="isOverdue(p.deadline) ? 'text-red-400' : ''">
                  截止 {{ formatDeadline(p.deadline) }}
                </span>
                <span class="flex items-center gap-1">
                  <span class="w-1.5 h-1.5 rounded-full" :class="priorityDot(p.priority)"></span>
                  {{ ['', '低', '中', '高'][p.priority] }}优先级
                </span>
              </div>
            </div>
          </div>
        </div>

        <EmptyState
          v-if="!projectStore.projects.length && !projectStore.loading"
          icon="📋"
          title="还没有项目"
          description="创建一个工作项目，拆分任务，追踪进度"
        >
          <van-button size="small" type="primary" round color="#4f46e5" class="mt-3" @click="showCreate = true">
            创建项目
          </van-button>
        </EmptyState>
      </div>
    </van-pull-refresh>

    <!-- Create Project Popup -->
    <van-popup v-model:show="showCreate" position="bottom" round :style="{ maxHeight: '85vh' }">
      <div class="p-4">
        <h3 class="text-lg font-bold mb-4 text-center">创建项目</h3>
        <van-field v-model="form.title" label="项目名称" placeholder="如：Q2产品发布" :rules="[{ required: true }]" />
        <van-field v-model="form.description" label="描述" type="textarea" rows="2" autosize placeholder="简要描述项目目标..." />
        <van-field v-model="form.icon" label="图标" placeholder="选一个emoji">
          <template #button>
            <div class="flex gap-1">
              <span v-for="e in ['📋','🚀','💻','📊','📱','🎨','📦','🔧']" :key="e"
                class="cursor-pointer text-lg" @click="form.icon = e">{{ e }}</span>
            </div>
          </template>
        </van-field>
        <van-field label="优先级" is-link readonly :model-value="['', '低', '中', '高'][form.priority]" @click="showPriorityPicker = true" />
        <van-field v-model="form.deadline" label="截止日期" is-link readonly placeholder="选填" @click="showDatePicker = true" />
        <van-button type="primary" block round color="#4f46e5" class="mt-4" :loading="creating" @click="handleCreate">
          创建
        </van-button>
      </div>
    </van-popup>

    <van-popup v-model:show="showPriorityPicker" position="bottom" round>
      <van-picker
        :columns="priorityColumns"
        @confirm="({ selectedValues }: any) => { form.priority = selectedValues[0]; showPriorityPicker = false }"
        @cancel="showPriorityPicker = false"
      />
    </van-popup>

    <van-popup v-model:show="showDatePicker" position="bottom" round>
      <van-date-picker
        :min-date="new Date()"
        @confirm="({ selectedValues }: any) => { form.deadline = selectedValues.join('-'); showDatePicker = false }"
        @cancel="showDatePicker = false"
      />
    </van-popup>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { showToast } from 'vant'
import { useProjectStore } from '@/stores/project'
import ProgressBar from '@/components/ProgressBar.vue'
import EmptyState from '@/components/EmptyState.vue'

const projectStore = useProjectStore()
const activeTab = ref('')
const showCreate = ref(false)

const priorityColumns = [
  { text: '低优先级', value: 1 },
  { text: '中优先级', value: 2 },
  { text: '高优先级', value: 3 },
]
const creating = ref(false)
const refreshing = ref(false)
const showPriorityPicker = ref(false)
const showDatePicker = ref(false)

const form = ref({
  title: '',
  description: '',
  icon: '📋',
  priority: 2,
  deadline: '',
})

onMounted(() => loadProjects())

async function loadProjects() {
  await projectStore.fetchProjects(activeTab.value)
}

async function onRefresh() {
  await loadProjects()
  refreshing.value = false
}

function statusLabel(s: string) {
  return { planning: '规划中', in_progress: '进行中', completed: '已完成', archived: '已归档' }[s] || s
}

function statusClass(s: string) {
  return {
    planning: 'bg-gray-100 text-gray-500',
    in_progress: 'bg-blue-50 text-blue-600',
    completed: 'bg-green-50 text-green-600',
    archived: 'bg-gray-100 text-gray-400',
  }[s] || ''
}

function priorityDot(p: number) {
  return ['', 'bg-gray-300', 'bg-yellow-400', 'bg-red-400'][p]
}

function formatDeadline(d: string) {
  if (!d) return ''
  return d.slice(0, 10)
}

function isOverdue(d: string) {
  if (!d) return false
  return new Date(d) < new Date()
}

async function handleCreate() {
  if (!form.value.title) { showToast('请输入项目名称'); return }
  creating.value = true
  try {
    await projectStore.createProject({
      ...form.value,
      status: 'planning',
      deadline: form.value.deadline || undefined,
    })
    showToast('创建成功')
    showCreate.value = false
    form.value = { title: '', description: '', icon: '📋', priority: 2, deadline: '' }
    loadProjects()
  } finally {
    creating.value = false
  }
}
</script>

<style scoped>
.line-clamp-1 {
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
