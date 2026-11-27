import type { Priority } from './types'
import type { DueStatus } from './dates'

export const PRIORITIES: Priority[] = ['high', 'medium', 'low']

export const PRIORITY_STYLES: Record<Priority, { dot: string; label: string }> = {
  high: { dot: 'bg-rose-500', label: 'High' },
  medium: { dot: 'bg-amber-400', label: 'Medium' },
  low: { dot: 'bg-emerald-500', label: 'Low' },
}

export const DUE_STYLES: Record<DueStatus, string> = {
  overdue: 'bg-rose-500/20 text-rose-300',
  today: 'bg-amber-400/20 text-amber-300',
  soon: 'bg-sky-400/15 text-sky-300',
  later: 'bg-white/5 text-slate-400',
}

// gives each label the same color every time, based on its text
const LABEL_COLORS = [
  'bg-violet-500/20 text-violet-200',
  'bg-sky-500/20 text-sky-200',
  'bg-emerald-500/20 text-emerald-200',
  'bg-pink-500/20 text-pink-200',
  'bg-orange-500/20 text-orange-200',
]

export function labelColor(label: string): string {
  const sum = [...label].reduce((total, ch) => total + ch.charCodeAt(0), 0)
  return LABEL_COLORS[sum % LABEL_COLORS.length]
}
