import request from './request'

export function getHabits() {
  return request.get('/habits')
}

export function createHabit(data: { name: string; icon?: string; color?: string; frequency?: string; weekly_target?: number }) {
  return request.post('/habits', data)
}

export function updateHabit(id: number, data: any) {
  return request.put(`/habits/${id}`, data)
}

export function archiveHabit(id: number) {
  return request.delete(`/habits/${id}`)
}

export function checkIn(id: number, note?: string) {
  return request.post(`/habits/${id}/checkin`, { note })
}

export function undoCheckIn(id: number) {
  return request.delete(`/habits/${id}/checkin`)
}

export function getCalendar(id: number, year: number, month: number) {
  return request.get(`/habits/${id}/calendar`, { params: { year, month } })
}

export function getTodayHabits() {
  return request.get('/habits/today')
}
