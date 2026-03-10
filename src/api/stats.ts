import request from './request'

export function getDashboard() {
  return request.get('/dashboard')
}

export function getActivities(params?: { page?: number; size?: number }) {
  return request.get('/activity', { params })
}
