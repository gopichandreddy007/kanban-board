// "YYYY-MM-DD" for a date in the user's own timezone
export function toDateKey(date: Date): string {
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${m}-${d}`
}

export type DueStatus = 'overdue' | 'today' | 'soon' | 'later'

// how close a due date is. "soon" = within the next 3 days
export function dueStatus(dueDate: string, today: string = toDateKey(new Date())): DueStatus {
  if (dueDate < today) return 'overdue' // "YYYY-MM-DD" strings sort like dates
  if (dueDate === today) return 'today'
  const days = (new Date(dueDate + 'T00:00').getTime() - new Date(today + 'T00:00').getTime()) / 86_400_000
  return days <= 3 ? 'soon' : 'later'
}

// "2026-11-28" -> "Nov 28"
export function shortDate(dateKey: string): string {
  return new Date(dateKey + 'T00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}
