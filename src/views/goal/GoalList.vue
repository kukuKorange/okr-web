<template>
  <div class="page-container">
    <div class="px-4 pt-4">
      <div class="flex items-center justify-between mb-4">
        <h1 class="text-lg font-bold text-gray-800 dark:text-white">我的目标</h1>
        <van-button icon="plus" type="primary" size="small" round color="#4f46e5" @click="showCreate = true">
          新建
        </van-button>
      </div>

      <van-tabs v-model:active="activeTab" shrink @change="onTabChange">
        <van-tab title="进行中" name="active" />
        <van-tab title="已完成" name="completed" />
        <van-tab title="已归档" name="archived" />
      </van-tabs>
    </div>

    <van-pull-refresh v-model="refreshing" @refresh="onRefresh">
      <van-list v-model:loading="listLoading" :finished="finished" finished-text="没有更多了" @load="onLoad">
        <div class="px-4 mt-3 space-y-3">
          <div
            v-for="goal in goalStore.goals"
            :key="goal.id"
            class="card cursor-pointer active:scale-[0.98] transition-transform"
            @click="$router.push(`/goals/${goal.id}`)"
          >
            <div class="flex items-start gap-3">
              <div class="text-2xl">{{ categoryIcon(goal.category) }}</div>
              <div class="flex-1 min-w-0">
                <div class="flex items-center justify-between">
                  <h3 class="font-semibold text-gray-800 dark:text-white truncate">{{ goal.title }}</h3>
                  <span v-if="goal.family_id" class="text-xs bg-primary-50 text-primary-600 px-2 py-0.5 rounded-full">家庭</span>
                </div>
                <div class="mt-2">
                  <div class="flex items-center justify-between text-xs text-gray-400 mb-1">
                    <span>{{ formatNumber(goal.current_value) }} / {{ formatNumber(goal.target_value) }} {{ goal.unit }}</span>
                    <span class="font-semibold text-primary-500">{{ Math.round(goal.progress) }}%</span>
                  </div>
                  <ProgressBar :progress="goal.progress" />
                </div>
                <div class="flex items-center justify-between mt-2 text-xs text-gray-400">
                  <span>{{ categoryLabel(goal.category) }}</span>
                  <span :class="daysRemaining(goal.deadline) < 3 ? 'text-red-400' : ''">
                    {{ daysRemaining(goal.deadline) > 0 ? `还剩 ${daysRemaining(goal.deadline)} 天` : '已截止' }}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <EmptyState
            v-if="!goalStore.goals.length && !listLoading"
            icon="🎯"
            title="还没有目标"
            description="设定一个小目标，开始你的进步之旅"
          >
            <van-button size="small" type="primary" round color="#4f46e5" class="mt-3" @click="showCreate = true">
              创建目标
            </van-button>
          </EmptyState>
        </div>
      </van-list>
    </van-pull-refresh>

    <!-- Create Goal Popup -->
    <van-popup v-model:show="showCreate" position="bottom" round :style="{ maxHeight: '85vh' }">
      <div class="p-4">
        <h3 class="text-lg font-bold mb-4 text-center">创建目标</h3>
        <van-field v-model="form.title" label="目标名称" placeholder="如：30天减重5斤" :rules="[{ required: true }]" />
        <van-field label="分类" is-link readonly :model-value="categoryLabel(form.category)" @click="showCategoryPicker = true" />
        <van-field v-model.number="form.target_value" type="number" label="目标值" placeholder="如：70" />
        <van-field v-model="form.unit" label="单位" placeholder="如：kg、元、小时" />
        <van-field v-model.number="form.start_value" type="number" label="起始值" placeholder="当前值" />
        <van-field label="方向" is-link readonly :model-value="form.direction === 'increase' ? '增加' : '减少'" @click="showDirectionPicker = true" />
        <van-field v-model="form.deadline" label="截止日期" is-link readonly @click="showDatePicker = true" />
        <van-button type="primary" block round color="#4f46e5" class="mt-4" :loading="creating" @click="handleCreate">
          创建
        </van-button>
      </div>
    </van-popup>

    <van-popup v-model:show="showCategoryPicker" position="bottom" round>
      <van-picker
        :columns="categoryOptions"
        @confirm="({ selectedValues }: any) => { form.category = selectedValues[0]; showCategoryPicker = false }"
        @cancel="showCategoryPicker = false"
      />
    </van-popup>

    <van-popup v-model:show="showDirectionPicker" position="bottom" round>
      <van-picker
        :columns="directionOptions"
        @confirm="({ selectedValues }: any) => { form.direction = selectedValues[0]; showDirectionPicker = false }"
        @cancel="showDirectionPicker = false"
      />
    </van-popup>

    <van-popup v-model:show="showDatePicker" position="bottom" round>
      <van-date-picker
        v-model="datePickerValue"
        :min-date="new Date()"
        @confirm="onDateConfirm"
        @cancel="showDatePicker = false"
      />
    </van-popup>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { showToast } from 'vant'
import { useGoalStore } from '@/stores/goal'
import { categoryLabel, categoryIcon, formatNumber } from '@/utils/format'
import { daysRemaining } from '@/utils/date'
import ProgressBar from '@/components/ProgressBar.vue'
import EmptyState from '@/components/EmptyState.vue'

const goalStore = useGoalStore()
const activeTab = ref('active')
const showCreate = ref(false)
const creating = ref(false)
const refreshing = ref(false)
const listLoading = ref(false)
const finished = ref(false)
const page = ref(1)

const showCategoryPicker = ref(false)
const showDirectionPicker = ref(false)
const showDatePicker = ref(false)
const datePickerValue = ref<string[]>([])

const categoryOptions = [
  { text: '健身', value: 'fitness' },
  { text: '储蓄', value: 'saving' },
  { text: '学习', value: 'learning' },
  { text: '自定义', value: 'custom' },
]

const directionOptions = [
  { text: '增加', value: 'increase' },
  { text: '减少', value: 'decrease' },
]

const form = ref({
  title: '',
  category: 'custom',
  target_value: 0,
  unit: '',
  start_value: 0,
  direction: 'increase',
  deadline: '',
})

onMounted(() => loadGoals())

async function loadGoals() {
  page.value = 1
  finished.value = false
  await goalStore.fetchGoals(activeTab.value, 1)
  if (goalStore.goals.length >= goalStore.total) finished.value = true
}

function onTabChange() {
  loadGoals()
}

async function onRefresh() {
  await loadGoals()
  refreshing.value = false
}

async function onLoad() {
  page.value++
  await goalStore.fetchGoals(activeTab.value, page.value)
  listLoading.value = false
  if (goalStore.goals.length >= goalStore.total) finished.value = true
}

function onDateConfirm({ selectedValues }: any) {
  form.value.deadline = selectedValues.join('-')
  showDatePicker.value = false
}

async function handleCreate() {
  if (!form.value.title) { showToast('请输入目标名称'); return }
  if (!form.value.target_value) { showToast('请输入目标值'); return }
  if (!form.value.deadline) { showToast('请选择截止日期'); return }

  creating.value = true
  try {
    await goalStore.createGoal(form.value)
    showToast('创建成功')
    showCreate.value = false
    form.value = { title: '', category: 'custom', target_value: 0, unit: '', start_value: 0, direction: 'increase', deadline: '' }
    loadGoals()
  } finally {
    creating.value = false
  }
}
</script>
