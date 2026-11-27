import { describe, it, expect } from 'vitest'
import { matchesFilter, isFiltering, allLabels, EMPTY_FILTER } from './filter'
import { addCard, createBoard } from './board'
import type { Card } from './types'

const card: Card = {
  id: '1',
  title: 'Fix login bug',
  description: 'Users get logged out on refresh',
  priority: 'high',
  labels: ['bug', 'backend'],
  dueDate: null,
  createdAt: '',
}

describe('matchesFilter', () => {
  it('matches everything with an empty filter', () => {
    expect(matchesFilter(card, EMPTY_FILTER)).toBe(true)
  })

  it('searches title, description and labels, ignoring case', () => {
    expect(matchesFilter(card, { ...EMPTY_FILTER, text: 'LOGIN' })).toBe(true)
    expect(matchesFilter(card, { ...EMPTY_FILTER, text: 'refresh' })).toBe(true)
    expect(matchesFilter(card, { ...EMPTY_FILTER, text: 'backend' })).toBe(true)
    expect(matchesFilter(card, { ...EMPTY_FILTER, text: 'design' })).toBe(false)
  })

  it('filters by priority and label', () => {
    expect(matchesFilter(card, { ...EMPTY_FILTER, priority: 'high' })).toBe(true)
    expect(matchesFilter(card, { ...EMPTY_FILTER, priority: 'low' })).toBe(false)
    expect(matchesFilter(card, { ...EMPTY_FILTER, label: 'bug' })).toBe(true)
    expect(matchesFilter(card, { ...EMPTY_FILTER, label: 'frontend' })).toBe(false)
  })

  it('needs every part of the filter to match', () => {
    expect(matchesFilter(card, { text: 'login', priority: 'low', label: 'all' })).toBe(false)
  })
})

describe('isFiltering', () => {
  it('is false only for the empty filter', () => {
    expect(isFiltering(EMPTY_FILTER)).toBe(false)
    expect(isFiltering({ ...EMPTY_FILTER, text: '  ' })).toBe(false)
    expect(isFiltering({ ...EMPTY_FILTER, label: 'bug' })).toBe(true)
  })
})

describe('allLabels', () => {
  it('lists each label once, sorted', () => {
    let board = createBoard('B')
    board = addCard(board, board.columns[0].id, { title: 'a', labels: ['work', 'bug'] })
    board = addCard(board, board.columns[1].id, { title: 'b', labels: ['bug', 'personal'] })
    expect(allLabels(board)).toEqual(['bug', 'personal', 'work'])
  })
})
