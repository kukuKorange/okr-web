import request from './request'

export function createFamily(name: string) {
  return request.post('/family', { name })
}

export function getFamily() {
  return request.get('/family')
}

export function joinFamily(code: string) {
  return request.post('/family/join', { code })
}

export function getFamilyMembers() {
  return request.get('/family/members')
}

export function removeMember(id: number) {
  return request.delete(`/family/members/${id}`)
}

export function regenerateInviteCode() {
  return request.post('/family/invite-code')
}
