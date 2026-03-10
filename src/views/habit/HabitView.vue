<template>
  <div class="page-container">
    <div class="px-4 pt-4">
      <div class="flex items-center justify-between mb-4">
        <h1 class="text-lg font-bold text-gray-800 dark:text-white">我的习惯</h1>
        <van-button icon="plus" type="primary" size="small" round color="#4f46e5" @click="showCreate = true">
          添加
        </van-button>
      </div>

      <!-- Today's Check-in -->
      <div class="card mb-4" v-if="habitStore.todayHabits.length">
        <div class="section-title">今日打卡</div>
        <div class="space-y-3">
          <div
            v-for="item in habitStore.todayHabits"
            :key="item.habit.id"
            class="flex items-center gap-3 p-2 rounded-lg transition-all"
            :class="item.checked ? 'bg-green-50 dark:bg-green-900/20' : ''"
          >
            <div
              class="w-12 h-12 rounded-full flex items-center justify-center text-xl cursor-pointer transition-all active:scale-90"
              :style="{ backgroundColor: item.checked ? '#d1fae5' : item.habit.color + '20' }"
              @click="toggleCheckIn(item)"
            >
              {{ item.checked ? '✅' : item.habit.icon }}
            </div>
            <div class="flex-1">
              <span class="text-sm font-medium text-gray-700 dark:text-gray-200">{{ item.habit.name }}</span>
              <div class="flex items-center gap-2 mt-0.5">
                <StreakBadge :count="item.streak" />
                <span class="text-xs text-gray-400">{{ item.habit.frequency === 'daily' ? '每日' : `每周${item.habit.weekly_target}次` }}</span>
              </div>
            </div>
            <van-icon
              :name="item.checked ? 'checked' : 'circle'"
              :color="item.checked ? '#10b981' : '#d1d5db'"
              size="24"
              @click="toggleCheckIn(item)"
            />
          </div>
        </div>
      </div>

      <EmptyState
        v-if="!habitStore.todayHabits.length && !habitStore.loading"
        icon="✨"
        title="养成一个好习惯"
        description="每天坚持一点点，积少成多"
      >
        <van-button size="small" type="primary" round color="#4f46e5" class="mt-3" @click="showCreate = true">
          添加习惯
        </van-button>
      </EmptyState>

      <!-- Calendar Heatmap -->
      <div class="card mt-4" v-if="selectedHabit">
        <div class="section-title">打卡日历</div>
        <van-tabs v-model:active="selectedHabitId" shrink @change="onHabitSelect">
          <van-tab v-for="h in habitStore.todayHabits" :key="h.habit.id" :title="h.habit.name" :name="h.habit.id" />
        </van-tabs>
        <HeatmapCalendar :data="calendarData" class="mt-3" />
      </div>
    </div>

    <!-- Create Habit Popup -->
    <van-popup v-model:show="showCreate" position="bottom" round :style="{ maxHeight: '70vh' }">
      <div class="p-4">
        <h3 class="text-lg font-bold mb-4 text-center">添加习惯</h3>
        <van-field v-model="form.name" label="习惯名称" placeholder="如：阅读30分钟" />
        <van-field v-model="form.icon" label="图标" placeholder="选一个emoji" />
        <van-field label="频率" is-link readonly :model-value="form.frequency === 'daily' ? '每日' : '每周'" @click="showFreqPicker = true" />
        <van-field v-if="form.frequency === 'weekly'" v-model.number="form.weekly_target" type="number" label="每周次数" />
        <van-button type="primary" block round color="#4f46e5" class="mt-4" :loading="creating" @click="handleCreate">
          创建
        </van-button>
      </div>
    </van-popup>

    <van-popup v-model:show="showFreqPicker" position="bottom" round>
      <van-picker
        :columns="[{ text: '每天', value: 'daily' }, { text: '每周', value: 'weekly' }]"
        @confirm="({ selectedValues }: any) => { form.frequency = selectedValues[0]; showFreqPicker = false }"
        @cancel="showFreqPicker = false"
      />
    </van-popup>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
import { showToast } from 'vant'
import { useHabitStore } from '@/stores/habit'
import { createHabit, getCalendar } from '@/api/habit'
import StreakBadge from '@/components/StreakBadge.vue'
import HeatmapCalendar from '@/components/HeatmapCalendar.vue'
import EmptyState from '@/components/EmptyState.vue'

const habitStore = useHabitStore()
const showCreate = ref(false)
const showFreqPicker = ref(false)
const creating = ref(false)
const selectedHabitId = ref<number | undefined>(undefined)
const calendarData = ref<any[]>([])

const form = ref({ name: '', icon: '📌', frequency: 'daily', weekly_target: 3 })

const selectedHabit = computed(() =>
  habitStore.todayHabits.find((h: any) => h.habit.id === selectedHabitId.value)
)

onMounted(async () => {
  await habitStore.fetchTodayHabits()
  if (habitStore.todayHabits.length) {
    selectedHabitId.value = habitStore.todayHabits[0].habit.id
    loadCalendar()
  }
})

watch(selectedHabitId, () => loadCalendar())

async function loadCalendar() {
  if (selectedHabitId.value == null) return
  const now = new Date()
  const res: any = await getCalendar(selectedHabitId.value, now.getFullYear(), now.getMonth() + 1)
  calendarData.value = res.data || []
}

async function onHabitSelect(id: number) {
  selectedHabitId.value = id
}

async function toggleCheckIn(item: any) {
  try {
    if (item.checked) {
      await habitStore.doUndoCheckIn(item.habit.id)
    } else {
      await habitStore.doCheckIn(item.habit.id)
    }
    loadCalendar()
  } catch {
    // handled
  }
}

async function handleCreate() {
  if (!form.value.name) { showToast('请输入习惯名称'); return }
  creating.value = true
  try {
    await createHabit(form.value)
    showToast('创建成功')
    showCreate.value = false
    form.value = { name: '', icon: '📌', frequency: 'daily', weekly_target: 3 }
    habitStore.fetchTodayHabits()
  } finally {
    creating.value = false
  }
}
</script>
