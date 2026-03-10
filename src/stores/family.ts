import { defineStore } from 'pinia'
import { ref } from 'vue'
import * as familyApi from '@/api/family'

export const useFamilyStore = defineStore('family', () => {
  const family = ref<any>(null)
  const members = ref<any[]>([])
  const hasFamily = ref(false)

  async function fetchFamily() {
    try {
      const res: any = await familyApi.getFamily()
      family.value = res.data
      members.value = res.data.members || []
      hasFamily.value = true
    } catch {
      hasFamily.value = false
    }
  }

  async function createFamily(name: string) {
    const res: any = await familyApi.createFamily(name)
    family.value = res.data
    hasFamily.value = true
    return res.data
  }

  async function joinFamily(code: string) {
    await familyApi.joinFamily(code)
    await fetchFamily()
  }

  return { family, members, hasFamily, fetchFamily, createFamily, joinFamily }
})
