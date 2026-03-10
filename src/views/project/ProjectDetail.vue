<template>
  <div class="page-container" v-if="project">
    <!-- Header -->
    <div class="px-4 pt-4 pb-3" :style="{ backgroundColor: project.color + '10' }">
      <div class="flex items-center gap-2 mb-3">
        <van-icon name="arrow-left" size="20" class="cursor-pointer text-gray-600" @click="$router.back()" />
        <span class="text-2xl">{{ project.icon }}</span>
        <h1 class="text-lg font-bold text-gray-800 dark:text-white flex-1 truncate">{{ project.title }}</h1>
        <van-popover v-model:show="showMenu" :actions="menuActions" @select="onMenuSelect" placement="bottom-end">
          <template #reference>
            <van-icon name="ellipsis" size="20" class="cursor-pointer text-gray-500" />
          </template>
        </van-popover>
      </div>

      <!-- Progress Summary -->
      <div class="flex items-center gap-4 mb-2">
        <div class="flex-1">
          <div class="flex justify-between text-xs text-gray-500 mb-1">
            <span>{{ project.task_stats?.done || 0 }} / {{ project.task_stats?.total || 0 }} 任务完成</span>
            <span class="font-bold" :style="{ color: project.color }">{{ Math.round(project.progress) }}%</span>
          </div>
          <ProgressBar :progress="project.progress" :color="project.color" />
        </div>
      </div>
      <div class="flex gap-3 text-xs text-gray-400">
        <span :class="statusClass(project.status)">{{ statusLabel(project.status) }}</span>
        <span v-if="project.deadline">截止 {{ project.deadline?.slice(0, 10) }}</span>
      </div>
    </div>

    <!-- View Toggle -->
    <div class="px-4 pt-3">
      <van-tabs v-model:active="viewMode" shrink>
        <van-tab title="看板" name="board" />
        <van-tab title="列表" name="list" />
      </van-tabs>
    </div>

    <!-- Kanban Board View -->
    <div v-if="viewMode === 'board'" class="px-4 mt-3">
      <div v-for="col in boardColumns" :key="col.key" class="mb-4">
        <div class="flex items-center justify-between mb-2">
          <div class="flex items-center gap-2">
            <span class="w-2 h-2 rounded-full" :class="col.dotClass"></span>
            <span class="text-sm font-semibold text-gray-600 dark:text-gray-300">{{ col.label }}</span>
            <span class="text-xs text-gray-400 bg-gray-100 dark:bg-gray-700 px-1.5 rounded-full">
              {{ tasksByStatus(col.key).length }}
            </span>
          </div>
          <van-icon v-if="col.key === 'todo'" name="plus" size="16" class="text-gray-400 cursor-pointer" @click="showAddTask = true" />
        </div>
        <div class="space-y-2">
          <div
            v-for="task in tasksByStatus(col.key)"
            :key="task.id"
            class="bg-white dark:bg-gray-800 rounded-lg p-3 shadow-sm border border-gray-100 dark:border-gray-700"
          >
            <div class="flex items-start justify-between gap-2">
              <div class="flex-1 min-w-0">
                <p class="text-sm font-medium text-gray-700 dark:text-gray-200" :class="task.status === 'done' ? 'line-through opacity-60' : ''">
                  {{ task.title }}
                </p>
                <p v-if="task.description" class="text-xs text-gray-400 mt-0.5 line-clamp-2">{{ task.description }}</p>
              </div>
              <van-popover :actions="taskActions(task)" @select="(a: any) => onTaskAction(a, task)" placement="bottom-end">
                <template #reference>
                  <van-icon name="ellipsis" size="14" class="text-gray-400 cursor-pointer mt-0.5" />
                </template>
              </van-popover>
            </div>
            <div class="flex items-center gap-2 mt-2 text-xs text-gray-400">
              <span v-if="task.due_date" :class="isTaskOverdue(task) ? 'text-red-400' : ''">
                {{ task.due_date?.slice(0, 10) }}
              </span>
              <span v-if="task.estimated_hours" class="flex items-center gap-0.5">
                ⏱ {{ task.estimated_hours }}h
              </span>
              <span class="w-1.5 h-1.5 rounded-full" :class="priorityDot(task.priority)"></span>
            </div>
          </div>
        </div>
        <div v-if="!tasksByStatus(col.key).length" class="text-center text-xs text-gray-300 py-4">
          暂无任务
        </div>
      </div>
    </div>

    <!-- List View -->
    <div v-if="viewMode === 'list'" class="px-4 mt-3">
      <div class="flex gap-2 mb-3">
        <van-field v-model="newTaskTitle" placeholder="快速添加任务..." class="flex-1 !rounded-full" @keyup.enter="quickAddTask" />
        <van-button icon="plus" type="primary" round size="small" color="#4f46e5" @click="quickAddTask" />
      </div>
      <div class="space-y-2">
        <div
          v-for="task in allTasks"
          :key="task.id"
          class="card flex items-center gap-3 !p-3"
        >
          <van-checkbox
            :model-value="task.status === 'done'"
            shape="round"
            @update:model-value="(v: boolean) => toggleTaskDone(task, v)"
          />
          <div class="flex-1 min-w-0">
            <p class="text-sm" :class="task.status === 'done' ? 'line-through text-gray-400' : 'text-gray-700 dark:text-gray-200'">
              {{ task.title }}
            </p>
            <div class="flex items-center gap-2 mt-0.5 text-xs text-gray-400">
              <span class="px-1.5 py-0.5 rounded text-xs" :class="statusBadge(task.status)">{{ statusLabel(task.status) }}</span>
              <span v-if="task.due_date" :class="isTaskOverdue(task) ? 'text-red-400' : ''">{{ task.due_date?.slice(0, 10) }}</span>
              <span v-if="task.estimated_hours">⏱ {{ task.estimated_hours }}h</span>
            </div>
          </div>
        </div>
      </div>
      <EmptyState v-if="!allTasks.length" icon="📝" title="还没有任务" description="添加任务来拆分你的项目" />
    </div>

    <!-- Add Task Sheet -->
    <van-action-sheet v-model:show="showAddTask" title="添加任务">
      <div class="p-4">
        <van-field v-model="taskForm.title" label="任务名称" placeholder="任务标题" :rules="[{ required: true }]" />
        <van-field v-model="taskForm.description" label="描述" type="textarea" rows="2" autosize placeholder="任务详情 (选填)" />
        <van-field v-model.number="taskForm.estimated_hours" type="number" label="预估工时" placeholder="小时 (选填)" />
        <van-field label="优先级" is-link readonly :model-value="['', '低', '中', '高'][taskForm.priority]" @click="showTaskPriority = true" />
        <van-field v-model="taskForm.due_date" label="截止日期" is-link readonly placeholder="选填" @click="showTaskDate = true" />
        <van-button type="primary" block round color="#4f46e5" class="mt-4" :loading="addingTask" @click="addTask">
          添加
        </van-button>
      </div>
    </van-action-sheet>

    <van-popup v-model:show="showTaskPriority" position="bottom" round>
      <van-picker
        :columns="priorityColumns"
        @confirm="({ selectedValues }: any) => { taskForm.priority = selectedValues[0]; showTaskPriority = false }"
        @cancel="showTaskPriority = false"
      />
    </van-popup>

    <van-popup v-model:show="showTaskDate" position="bottom" round>
      <van-date-picker
        :min-date="new Date()"
        @confirm="({ selectedValues }: any) => { taskForm.due_date = selectedValues.join('-'); showTaskDate = false }"
        @cancel="showTaskDate = false"
      />
    </van-popup>

    <!-- Edit Project -->
    <van-popup v-model:show="showEditProject" position="bottom" round :style="{ maxHeight: '70vh' }">
      <div class="p-4">
        <h3 class="text-lg font-bold mb-4 text-center">编辑项目</h3>
        <van-field v-model="editForm.title" label="项目名称" />
        <van-field v-model="editForm.description" label="描述" type="textarea" rows="2" autosize />
        <van-field label="状态" is-link readonly :model-value="statusLabel(editForm.status)" @click="showStatusPicker = true" />
        <van-button type="primary" block round color="#4f46e5" class="mt-4" @click="saveProject">保存</van-button>
      </div>
    </van-popup>

    <van-popup v-model:show="showStatusPicker" position="bottom" round>
      <van-picker
        :columns="statusColumns"
        @confirm="({ selectedValues }: any) => { editForm.status = selectedValues[0]; showStatusPicker = false }"
        @cancel="showStatusPicker = false"
      />
    </van-popup>

    <CelebrationModal v-model:show="showCelebration" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { showToast, showConfirmDialog } from 'vant'
import { getProject, createTask, updateTask, deleteTask, moveTask, updateProject } from '@/api/project'
import ProgressBar from '@/components/ProgressBar.vue'
import EmptyState from '@/components/EmptyState.vue'
import CelebrationModal from '@/components/CelebrationModal.vue'

const route = useRoute()
const projectId = Number(route.params.id)

const project = ref<any>(null)
const viewMode = ref('board')
const showMenu = ref(false)
const showAddTask = ref(false)
const showEditProject = ref(false)
const showStatusPicker = ref(false)
const showTaskPriority = ref(false)
const showTaskDate = ref(false)
const addingTask = ref(false)
const showCelebration = ref(false)
const newTaskTitle = ref('')

const taskForm = ref({ title: '', description: '', estimated_hours: 0, priority: 2, due_date: '' })
const editForm = ref({ title: '', description: '', status: '' })

const boardColumns = [
  { key: 'todo', label: '待办', dotClass: 'bg-gray-400' },
  { key: 'in_progress', label: '进行中', dotClass: 'bg-blue-400' },
  { key: 'done', label: '已完成', dotClass: 'bg-green-400' },
]

const priorityColumns = [
  { text: '低优先级', value: 1 },
  { text: '中优先级', value: 2 },
  { text: '高优先级', value: 3 },
]

const statusColumns = [
  { text: '规划中', value: 'planning' },
  { text: '进行中', value: 'in_progress' },
  { text: '已完成', value: 'completed' },
]

const menuActions = [
  { text: '编辑项目', value: 'edit' },
  { text: '开始项目', value: 'start' },
  { text: '归档', value: 'archive' },
]

const allTasks = computed(() => project.value?.tasks || [])

function tasksByStatus(status: string) {
  return allTasks.value.filter((t: any) => t.status === status)
}

function taskActions(task: any) {
  const actions = []
  if (task.status !== 'in_progress') actions.push({ text: '开始', value: 'in_progress' })
  if (task.status !== 'done') actions.push({ text: '完成', value: 'done' })
  if (task.status !== 'todo') actions.push({ text: '退回待办', value: 'todo' })
  actions.push({ text: '删除', value: 'delete' })
  return actions
}

onMounted(loadProject)

async function loadProject() {
  const res: any = await getProject(projectId)
  project.value = res.data
  editForm.value = { title: res.data.title, description: res.data.description || '', status: res.data.status }
}

async function onMenuSelect(action: any) {
  showMenu.value = false
  if (action.value === 'edit') {
    showEditProject.value = true
  } else if (action.value === 'start') {
    await updateProject(projectId, { status: 'in_progress' })
    loadProject()
  } else if (action.value === 'archive') {
    showConfirmDialog({ title: '确认归档？' }).then(async () => {
      await updateProject(projectId, { status: 'archived' })
      showToast('已归档')
      loadProject()
    }).catch(() => {})
  }
}

async function saveProject() {
  await updateProject(projectId, editForm.value)
  showToast('已保存')
  showEditProject.value = false
  loadProject()
}

async function addTask() {
  if (!taskForm.value.title) { showToast('请输入任务名称'); return }
  addingTask.value = true
  try {
    await createTask(projectId, {
      ...taskForm.value,
      estimated_hours: taskForm.value.estimated_hours || undefined,
      due_date: taskForm.value.due_date || undefined,
    })
    showToast('已添加')
    showAddTask.value = false
    taskForm.value = { title: '', description: '', estimated_hours: 0, priority: 2, due_date: '' }
    loadProject()
  } finally {
    addingTask.value = false
  }
}

async function quickAddTask() {
  if (!newTaskTitle.value.trim()) return
  await createTask(projectId, { title: newTaskTitle.value.trim(), priority: 2 })
  newTaskTitle.value = ''
  loadProject()
}

async function onTaskAction(action: any, task: any) {
  if (action.value === 'delete') {
    await deleteTask(projectId, task.id)
    showToast('已删除')
  } else {
    await moveTask(projectId, task.id, { status: action.value })
  }
  await loadProject()
  if (project.value?.status === 'completed') {
    showCelebration.value = true
  }
}

async function toggleTaskDone(task: any, done: boolean) {
  await updateTask(projectId, task.id, { status: done ? 'done' : 'todo' })
  await loadProject()
  if (project.value?.status === 'completed') {
    showCelebration.value = true
  }
}

function statusLabel(s: string) {
  return { planning: '规划中', in_progress: '进行中', completed: '已完成', done: '已完成', todo: '待办', archived: '已归档' }[s] || s
}

function statusClass(s: string) {
  return { planning: 'text-gray-500', in_progress: 'text-blue-500', completed: 'text-green-500' }[s] || ''
}

function statusBadge(s: string) {
  return {
    todo: 'bg-gray-100 text-gray-500',
    in_progress: 'bg-blue-50 text-blue-500',
    done: 'bg-green-50 text-green-500',
  }[s] || ''
}

function priorityDot(p: number) {
  return ['', 'bg-gray-300', 'bg-yellow-400', 'bg-red-400'][p]
}

function isTaskOverdue(task: any) {
  if (!task.due_date || task.status === 'done') return false
  return new Date(task.due_date) < new Date()
}
</script>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
