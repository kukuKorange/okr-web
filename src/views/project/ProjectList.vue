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
        <van-tab v-for="s in statusTabs" :key="s.value" :name="s.value">
          <template #title>
            <div class="flex items-center gap-1">
              <span class="w-2 h-2 rounded-full" :style="{ backgroundColor: s.dotColor }"></span>
              {{ s.label }}
            </div>
          </template>
        </van-tab>
      </van-tabs>
    </div>

    <van-pull-refresh v-model="refreshing" @refresh="onRefresh">
      <div class="px-4 mt-3">
        <!-- Grouped view when "全部" tab is selected -->
        <template v-if="activeTab === ''">
          <div v-for="group in groupedProjects" :key="group.status" class="mb-5">
            <div class="flex items-center gap-2 mb-2">
              <span class="w-2 h-2 rounded-full" :style="{ backgroundColor: statusDotColor(group.status) }"></span>
              <span class="text-sm font-semibold text-gray-600 dark:text-gray-300">{{ statusLabel(group.status) }}</span>
              <span class="text-xs text-gray-400 bg-gray-100 dark:bg-gray-700 px-1.5 rounded-full">
                {{ group.projects.length }}
              </span>
            </div>
            <div class="space-y-3">
              <ProjectCard v-for="p in group.projects" :key="p.id" :project="p" @click="$router.push(`/projects/${p.id}`)" />
            </div>
          </div>
        </template>
        <!-- Flat list for filtered view -->
        <template v-else>
          <div class="space-y-3">
            <ProjectCard
              v-for="p in projectStore.projects"
              :key="p.id"
              :project="p"
              @click="$router.push(`/projects/${p.id}`)"
            />
          </div>
        </template>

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
        <van-field label="初始状态" is-link readonly :model-value="statusLabel(form.status)" @click="showInitStatusPicker = true" />
        <van-field label="优先级" is-link readonly :model-value="['', '低', '中', '高'][form.priority]" @click="showPriorityPicker = true" />
        <van-field v-model="form.start_date" label="开始日期" is-link readonly placeholder="选填" @click="showStartPicker = true" />
        <van-field v-model="form.deadline" label="截止日期" is-link readonly placeholder="选填" @click="showDatePicker = true" />
        <van-button type="primary" block round color="#4f46e5" class="mt-4" :loading="creating" @click="handleCreate">
          创建
        </van-button>
      </div>
    </van-popup>

    <van-popup v-model:show="showInitStatusPicker" position="bottom" round>
      <van-picker
        :columns="initStatusColumns"
        @confirm="({ selectedValues }: any) => { form.status = selectedValues[0]; showInitStatusPicker = false }"
        @cancel="showInitStatusPicker = false"
      />
    </van-popup>

    <van-popup v-model:show="showPriorityPicker" position="bottom" round>
      <van-picker
        :columns="priorityColumns"
        @confirm="({ selectedValues }: any) => { form.priority = selectedValues[0]; showPriorityPicker = false }"
        @cancel="showPriorityPicker = false"
      />
    </van-popup>

    <van-popup v-model:show="showStartPicker" position="bottom" round>
      <van-date-picker
        @confirm="({ selectedValues }: any) => { form.start_date = selectedValues.join('-'); showStartPicker = false }"
        @cancel="showStartPicker = false"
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
import { ref, computed, onMounted } from 'vue'
import { showToast } from 'vant'
import { useProjectStore } from '@/stores/project'
import EmptyState from '@/components/EmptyState.vue'
import ProjectCard from './ProjectCard.vue'

const projectStore = useProjectStore()
const activeTab = ref('')
const showCreate = ref(false)

const statusTabs = [
  { value: 'to_discuss', label: '待讨论', dotColor: '#a78bfa' },
  { value: 'pending', label: '待启动', dotColor: '#f59e0b' },
  { value: 'planning', label: '规划中', dotColor: '#6b7280' },
  { value: 'in_progress', label: '开发中', dotColor: '#3b82f6' },
  { value: 'completed', label: '已完成', dotColor: '#10b981' },
]

const statusOrder = ['in_progress', 'planning', 'pending', 'to_discuss', 'completed']

const priorityColumns = [
  { text: '低优先级', value: 1 },
  { text: '中优先级', value: 2 },
  { text: '高优先级', value: 3 },
]

const initStatusColumns = [
  { text: '待讨论', value: 'to_discuss' },
  { text: '待启动', value: 'pending' },
  { text: '规划中', value: 'planning' },
  { text: '开发中', value: 'in_progress' },
]

const creating = ref(false)
const refreshing = ref(false)
const showPriorityPicker = ref(false)
const showDatePicker = ref(false)
const showStartPicker = ref(false)
const showInitStatusPicker = ref(false)

const form = ref({
  title: '',
  description: '',
  icon: '📋',
  status: 'planning',
  priority: 2,
  start_date: '',
  deadline: '',
})

const groupedProjects = computed(() => {
  const map = new Map<string, any[]>()
  for (const p of projectStore.projects) {
    if (!map.has(p.status)) map.set(p.status, [])
    map.get(p.status)!.push(p)
  }
  return statusOrder
    .filter(s => map.has(s))
    .map(s => ({ status: s, projects: map.get(s)! }))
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
  const labels: Record<string, string> = {
    to_discuss: '待讨论',
    pending: '待启动',
    planning: '规划中',
    in_progress: '开发中',
    completed: '已完成',
    archived: '已归档',
  }
  return labels[s] || s
}

function statusDotColor(s: string) {
  const colors: Record<string, string> = {
    to_discuss: '#a78bfa',
    pending: '#f59e0b',
    planning: '#6b7280',
    in_progress: '#3b82f6',
    completed: '#10b981',
    archived: '#9ca3af',
  }
  return colors[s] || '#6b7280'
}

async function handleCreate() {
  if (!form.value.title) { showToast('请输入项目名称'); return }
  creating.value = true
  try {
    await projectStore.createProject({
      ...form.value,
      start_date: form.value.start_date || undefined,
      deadline: form.value.deadline || undefined,
    })
    showToast('创建成功')
    showCreate.value = false
    form.value = { title: '', description: '', icon: '📋', status: 'planning', priority: 2, start_date: '', deadline: '' }
    loadProjects()
  } finally {
    creating.value = false
  }
}
</script>
