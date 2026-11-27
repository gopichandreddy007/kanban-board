import type { Board, Card, Priority } from './types'

export type CardFilter = {
  text: string
  priority: Priority | 'all'
  label: string | 'all'
}

export const EMPTY_FILTER: CardFilter = { text: '', priority: 'all', label: 'all' }

export function isFiltering(filter: CardFilter): boolean {
  return filter.text.trim() !== '' || filter.priority !== 'all' || filter.label !== 'all'
}

// does the card match the search text, priority and label?
export function matchesFilter(card: Card, filter: CardFilter): boolean {
  const text = filter.text.trim().toLowerCase()
  if (text) {
    const haystack = [card.title, card.description, ...card.labels].join(' ').toLowerCase()
    if (!haystack.includes(text)) return false
  }
  if (filter.priority !== 'all' && card.priority !== filter.priority) return false
  if (filter.label !== 'all' && !card.labels.includes(filter.label)) return false
  return true
}

// every label used on the board, A to Z
export function allLabels(board: Board): string[] {
  return [...new Set(Object.values(board.cards).flatMap((c) => c.labels))].sort()
}
