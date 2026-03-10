<template>
  <div class="page-container" v-if="goal">
    <!-- Header with Progress Ring -->
    <div class="bg-gradient-to-br from-primary-500 to-primary-700 px-4 pt-6 pb-8 text-white">
      <div class="flex items-center mb-4">
        <van-icon name="arrow-left" size="20" class="cursor-pointer" @click="$router.back()" />
        <span class="ml-2 font-semibold">{{ goal.title }}</span>
      </div>
      <div class="flex items-center justify-center">
        <ProgressRing :progress="goal.progress" :size="140" />
      </div>
      <div class="text-center mt-3">
        <span class="text-2xl font-bold">{{ formatNumber(goal.current_value) }}</span>
        <span class="text-primary-200"> / {{ formatNumber(goal.target_value) }} {{ goal.unit }}</span>
      </div>
      <div class="text-center text-sm text-primary-200 mt-1">
        {{ goal.status === 'completed' ? '已完成 🎉' : `还剩 ${daysRemaining(goal.deadline)} 天` }}
      </div>
    </div>

    <div class="px-4 -mt-4">
      <!-- Quick Log Button -->
      <van-button
        v-if="goal.status === 'active'"
        type="primary"
        block
        round
        color="#4f46e5"
        class="shadow-lg"
        @click="showLogSheet = true"
      >
        📝 记录今天
      </van-button>

      <!-- Milestones -->
      <div class="card mt-4" v-if="milestones.length">
        <div class="section-title">里程碑</div>
        <MilestoneTimeline :milestones="milestones" />
      </div>

      <!-- Trend Chart -->
      <div class="card mt-4" v-if="logs.length > 1">
        <div class="section-title flex items-center justify-between">
          <span>趋势</span>
          <van-button size="mini" plain @click="loadPrediction" v-if="!prediction">AI 预测</van-button>
        </div>
        <div v-if="prediction" class="text-sm text-gray-500 mb-2">
          预计 <strong class="text-primary-500">{{ prediction.predicted_date }}</strong> 完成（还需 {{ prediction.days_remaining }} 天）
        </div>
        <TrendChart :logs="trendData" :target="goal.target_value" />
      </div>

      <!-- Logs -->
      <div class="card mt-4">
        <div class="section-title">记录历史</div>
        <div v-if="logs.length" class="space-y-3">
          <div v-for="log in logs" :key="log.id" class="flex items-start gap-3 pb-3 border-b border-gray-100 dark:border-gray-700 last:border-0">
            <div class="w-8 h-8 rounded-full bg-primary-50 flex items-center justify-center text-sm font-bold text-primary-600">
              {{ new Date(log.log_date).getDate() }}
            </div>
            <div class="flex-1">
              <div class="flex items-center justify-between">
                <span class="text-sm font-medium text-gray-700 dark:text-gray-200">{{ log.value }} {{ goal.unit }}</span>
                <span class="text-xs text-gray-400">{{ log.log_date?.slice(0, 10) }}</span>
              </div>
              <p v-if="log.note" class="text-xs text-gray-400 mt-0.5">{{ log.note }}</p>
            </div>
          </div>
        </div>
        <EmptyState v-else icon="📝" title="还没有记录" description="点击上方按钮记录今天的进展" />
      </div>
    </div>

    <!-- Log Sheet -->
    <GoalLogSheet
      v-model:show="showLogSheet"
      :goal="goal"
      @submitted="onLogSubmitted"
    />

    <!-- Celebration -->
    <CelebrationModal v-model:show="showCelebration" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { getGoal, getGoalLogs, getGoalTrend, getGoalPrediction, getMilestones } from '@/api/goal'
import { formatNumber } from '@/utils/format'
import { daysRemaining } from '@/utils/date'
import ProgressRing from '@/components/ProgressRing.vue'
import ProgressBar from '@/components/ProgressBar.vue'
import TrendChart from '@/components/TrendChart.vue'
import MilestoneTimeline from '@/components/MilestoneTimeline.vue'
import GoalLogSheet from '@/components/GoalLogSheet.vue'
import CelebrationModal from '@/components/CelebrationModal.vue'
import EmptyState from '@/components/EmptyState.vue'

const route = useRoute()
const goalId = Number(route.params.id)

const goal = ref<any>(null)
const logs = ref<any[]>([])
const trendData = ref<any[]>([])
const milestones = ref<any[]>([])
const prediction = ref<any>(null)
const showLogSheet = ref(false)
const showCelebration = ref(false)

onMounted(async () => {
  await Promise.all([loadGoal(), loadLogs(), loadTrend(), loadMilestones()])
})

async function loadGoal() {
  const res: any = await getGoal(goalId)
  goal.value = res.data
}

async function loadLogs() {
  const res: any = await getGoalLogs(goalId, { page: 1, size: 50 })
  logs.value = res.data.list || []
}

async function loadTrend() {
  const res: any = await getGoalTrend(goalId)
  trendData.value = res.data || []
}

async function loadMilestones() {
  const res: any = await getMilestones(goalId)
  milestones.value = res.data || []
}

async function loadPrediction() {
  try {
    const res: any = await getGoalPrediction(goalId)
    prediction.value = res.data
  } catch {
    // handled
  }
}

async function onLogSubmitted() {
  await Promise.all([loadGoal(), loadLogs(), loadTrend()])
  if (goal.value?.status === 'completed') {
    showCelebration.value = true
  }
}
</script>
