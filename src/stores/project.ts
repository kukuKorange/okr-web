import { defineStore } from 'pinia'
import { ref } from 'vue'
import * as projectApi from '@/api/project'

export const useProjectStore = defineStore('project', () => {
  const projects = ref<any[]>([])
  const total = ref(0)
  const loading = ref(false)
  const currentProject = ref<any>(null)

  async function fetchProjects(status = '', page = 1, size = 20) {
    loading.value = true
    try {
      const res: any = await projectApi.getProjects({ status, page, size })
      projects.value = res.data.list || []
      total.value = res.data.total
    } finally {
      loading.value = false
    }
  }

  async function fetchProject(id: number) {
    const res: any = await projectApi.getProject(id)
    currentProject.value = res.data
    return res.data
  }

  async function createProject(data: any) {
    const res: any = await projectApi.createProject(data)
    return res.data
  }

  return { projects, total, loading, currentProject, fetchProjects, fetchProject, createProject }
})
