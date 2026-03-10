import { defineStore } from 'pinia'
import { ref } from 'vue'
import * as goalApi from '@/api/goal'

export const useGoalStore = defineStore('goal', () => {
  const goals = ref<any[]>([])
  const total = ref(0)
  const loading = ref(false)
  const currentGoal = ref<any>(null)

  async function fetchGoals(status = '', page = 1, size = 20) {
    loading.value = true
    try {
      const res: any = await goalApi.getGoals({ status, page, size })
      goals.value = res.data.list || []
      total.value = res.data.total
    } finally {
      loading.value = false
    }
  }

  async function fetchGoal(id: number) {
    const res: any = await goalApi.getGoal(id)
    currentGoal.value = res.data
    return res.data
  }

  async function createGoal(data: any) {
    const res: any = await goalApi.createGoal(data)
    goals.value.unshift(res.data)
    return res.data
  }

  return { goals, total, loading, currentGoal, fetchGoals, fetchGoal, createGoal }
})
