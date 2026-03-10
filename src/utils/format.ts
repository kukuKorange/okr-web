export function formatNumber(n: number): string {
  if (n >= 10000) return (n / 10000).toFixed(1) + '万'
  if (n >= 1000) return (n / 1000).toFixed(1) + 'k'
  return n.toFixed(n % 1 === 0 ? 0 : 1)
}

export function categoryLabel(category: string): string {
  const map: Record<string, string> = {
    fitness: '健身',
    saving: '储蓄',
    learning: '学习',
    custom: '自定义',
  }
  return map[category] || category
}

export function categoryIcon(category: string): string {
  const map: Record<string, string> = {
    fitness: '💪',
    saving: '💰',
    learning: '📖',
    custom: '🎯',
  }
  return map[category] || '🎯'
}

export function priorityLabel(p: number): string {
  return ['', '低', '中', '高'][p] || ''
}

export function priorityColor(p: number): string {
  return ['', '#9ca3af', '#f59e0b', '#ef4444'][p] || '#9ca3af'
}
