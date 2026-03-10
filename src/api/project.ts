import request from './request'

export function getProjects(params?: { status?: string; page?: number; size?: number }) {
  return request.get('/projects', { params })
}

export function getProject(id: number) {
  return request.get(`/projects/${id}`)
}

export function createProject(data: any) {
  return request.post('/projects', data)
}

export function updateProject(id: number, data: any) {
  return request.put(`/projects/${id}`, data)
}

export function archiveProject(id: number) {
  return request.delete(`/projects/${id}`)
}

export function createPhase(projectId: number, data: { title: string; sort_order?: number }) {
  return request.post(`/projects/${projectId}/phases`, data)
}

export function updatePhase(projectId: number, phaseId: number, data: any) {
  return request.put(`/projects/${projectId}/phases/${phaseId}`, data)
}

export function deletePhase(projectId: number, phaseId: number) {
  return request.delete(`/projects/${projectId}/phases/${phaseId}`)
}

export function createTask(projectId: number, data: any) {
  return request.post(`/projects/${projectId}/tasks`, data)
}

export function updateTask(projectId: number, taskId: number, data: any) {
  return request.put(`/projects/${projectId}/tasks/${taskId}`, data)
}

export function deleteTask(projectId: number, taskId: number) {
  return request.delete(`/projects/${projectId}/tasks/${taskId}`)
}

export function moveTask(projectId: number, taskId: number, data: { status: string; phase_id?: number }) {
  return request.put(`/projects/${projectId}/tasks/${taskId}/move`, data)
}

export function getOverdueTasks() {
  return request.get('/projects/overdue-tasks')
}
