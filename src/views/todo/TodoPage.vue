<template>
  <div class="page-container">
    <div class="px-4 pt-4">
      <h1 class="text-lg font-bold text-gray-800 dark:text-white mb-4">待办清单</h1>

      <!-- Quick Add -->
      <div class="flex gap-2 mb-4">
        <van-field
          v-model="newTodo"
          placeholder="添加待办事项..."
          class="flex-1 !rounded-full"
          @keyup.enter="addTodo"
        />
        <van-button icon="plus" type="primary" round size="small" color="#4f46e5" @click="addTodo" />
      </div>

      <van-tabs v-model:active="filter" shrink @change="loadTodos">
        <van-tab title="待完成" name="all" />
        <van-tab title="今日" name="today" />
        <van-tab title="逾期" name="overdue" :badge="overdueCount || undefined" />
        <van-tab title="已完成" name="completed" />
      </van-tabs>
    </div>

    <div class="px-4 mt-3 space-y-2">
      <van-swipe-cell v-for="todo in todos" :key="todo.id">
        <div
          class="card flex items-center gap-3 !p-3"
          :class="todo.is_completed ? 'opacity-50' : ''"
        >
          <van-checkbox
            :model-value="todo.is_completed"
            shape="round"
            @update:model-value="toggleComplete(todo)"
          />
          <div class="flex-1 min-w-0">
            <p
              class="text-sm"
              :class="todo.is_completed ? 'line-through text-gray-400' : 'text-gray-700 dark:text-gray-200'"
            >
              {{ todo.content }}
            </p>
            <div class="flex items-center gap-2 mt-0.5">
              <span v-if="todo.due_date" class="text-xs" :class="isOverdue(todo) ? 'text-red-400' : 'text-gray-400'">
                {{ todo.due_date?.slice(0, 10) }}
              </span>
              <span v-if="todo.goal" class="text-xs text-primary-400">🎯 {{ todo.goal.title }}</span>
              <span
                class="text-xs px-1.5 py-0.5 rounded-full"
                :style="{ backgroundColor: priorityColor(todo.priority) + '20', color: priorityColor(todo.priority) }"
              >
                {{ priorityLabel(todo.priority) }}
              </span>
            </div>
          </div>
        </div>
        <template #right>
          <van-button square type="danger" text="删除" class="h-full" @click="removeTodo(todo.id)" />
        </template>
      </van-swipe-cell>

      <EmptyState
        v-if="!todos.length && !loading"
        icon="📝"
        title="清单为空"
        description="添加一些待办事项吧"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { showToast } from 'vant'
import { getTodos, createTodo, updateTodo, deleteTodo } from '@/api/todo'
import { priorityLabel, priorityColor } from '@/utils/format'
import EmptyState from '@/components/EmptyState.vue'

const todos = ref<any[]>([])
const filter = ref('all')
const newTodo = ref('')
const loading = ref(false)
const overdueCount = ref(0)

onMounted(() => {
  loadTodos()
  loadOverdueCount()
})

async function loadTodos() {
  loading.value = true
  try {
    const res: any = await getTodos(filter.value)
    todos.value = res.data || []
  } finally {
    loading.value = false
  }
}

async function loadOverdueCount() {
  const res: any = await getTodos('overdue')
  overdueCount.value = (res.data || []).length
}

async function addTodo() {
  if (!newTodo.value.trim()) return
  await createTodo({ content: newTodo.value.trim(), priority: 2 })
  newTodo.value = ''
  loadTodos()
}

async function toggleComplete(todo: any) {
  await updateTodo(todo.id, { is_completed: !todo.is_completed })
  loadTodos()
}

async function removeTodo(id: number) {
  await deleteTodo(id)
  showToast('已删除')
  loadTodos()
}

function isOverdue(todo: any): boolean {
  if (!todo.due_date || todo.is_completed) return false
  return new Date(todo.due_date) < new Date()
}
</script>
