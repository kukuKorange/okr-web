import request from './request'

export function register(data: { nickname: string; email: string; phone?: string; password: string }) {
  return request.post('/auth/register', data)
}

export function login(data: { account: string; password: string }) {
  return request.post('/auth/login', data)
}

export function refreshToken(refresh_token: string) {
  return request.post('/auth/refresh', { refresh_token })
}

export function getProfile() {
  return request.get('/auth/profile')
}

export function updateProfile(data: { nickname?: string; phone?: string }) {
  return request.put('/auth/profile', data)
}

export function uploadFile(file: File, folder = 'uploads') {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('folder', folder)
  return request.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
}
