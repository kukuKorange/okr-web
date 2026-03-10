import { defineStore } from 'pinia'
import { ref } from 'vue'
import * as habitApi from '@/api/habit'

export const useHabitStore = defineStore('habit', () => {
  const habits = ref<any[]>([])
  const todayHabits = ref<any[]>([])
  const loading = ref(false)

  async function fetchHabits() {
    const res: any = await habitApi.getHabits()
    habits.value = res.data || []
  }

  async function fetchTodayHabits() {
    loading.value = true
    try {
      const res: any = await habitApi.getTodayHabits()
      todayHabits.value = res.data || []
    } finally {
      loading.value = false
    }
  }

  async function doCheckIn(id: number, note?: string) {
    await habitApi.checkIn(id, note)
    await fetchTodayHabits()
  }

  async function doUndoCheckIn(id: number) {
    await habitApi.undoCheckIn(id)
    await fetchTodayHabits()
  }

  return { habits, todayHabits, loading, fetchHabits, fetchTodayHabits, doCheckIn, doUndoCheckIn }
})
