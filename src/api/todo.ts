import request from './request'

export function getTodos(filter = 'all') {
  return request.get('/todos', { params: { filter } })
}

export function createTodo(data: { content: string; due_date?: string; priority?: number; goal_id?: number }) {
  return request.post('/todos', data)
}

export function updateTodo(id: number, data: any) {
  return request.put(`/todos/${id}`, data)
}

export function deleteTodo(id: number) {
  return request.delete(`/todos/${id}`)
}

export function reorderTodos(ids: number[]) {
  return request.put('/todos/reorder', { ids })
}
