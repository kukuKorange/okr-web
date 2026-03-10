import request from './request'

export function getGoals(params: { status?: string; page?: number; size?: number }) {
  return request.get('/goals', { params })
}

export function getGoal(id: number) {
  return request.get(`/goals/${id}`)
}

export function createGoal(data: any) {
  return request.post('/goals', data)
}

export function updateGoal(id: number, data: any) {
  return request.put(`/goals/${id}`, data)
}

export function archiveGoal(id: number) {
  return request.delete(`/goals/${id}`)
}

export function getGoalLogs(id: number, params?: { page?: number; size?: number }) {
  return request.get(`/goals/${id}/logs`, { params })
}

export function addGoalLog(id: number, data: { value: number; note?: string; photo_url?: string; plan_tomorrow?: string; log_date?: string }) {
  return request.post(`/goals/${id}/logs`, data)
}

export function getGoalTrend(id: number) {
  return request.get(`/goals/${id}/trend`)
}

export function getGoalPrediction(id: number) {
  return request.get(`/goals/${id}/predict`)
}

export function getMilestones(id: number) {
  return request.get(`/goals/${id}/milestones`)
}

export function createMilestone(goalId: number, data: { title: string; target_value: number; target_date: string }) {
  return request.post(`/goals/${goalId}/milestones`, data)
}
