import { describe, it, expect } from 'vitest'
import { dueStatus, shortDate, toDateKey } from './dates'

describe('dueStatus', () => {
  const today = '2026-11-26'

  it('knows overdue, today, soon and later', () => {
    expect(dueStatus('2026-11-25', today)).toBe('overdue')
    expect(dueStatus('2026-11-26', today)).toBe('today')
    expect(dueStatus('2026-11-29', today)).toBe('soon')
    expect(dueStatus('2026-11-30', today)).toBe('later')
  })

  it('works across months and years', () => {
    expect(dueStatus('2027-01-01', '2026-12-30')).toBe('soon')
    expect(dueStatus('2026-12-31', '2027-01-01')).toBe('overdue')
  })
})

describe('shortDate', () => {
  it('shows month and day', () => {
    expect(shortDate('2026-11-28')).toBe('Nov 28')
  })
})

describe('toDateKey', () => {
  it('uses the local date', () => {
    expect(toDateKey(new Date(2026, 0, 5, 23, 30))).toBe('2026-01-05')
  })
})
