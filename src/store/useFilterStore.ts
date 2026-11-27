import { create } from 'zustand'
import { EMPTY_FILTER, type CardFilter } from '../lib/filter'

// the search box and filters. Kept apart from the boards: it isn't saved and can't be undone
type FilterState = CardFilter & {
  setFilter: (changes: Partial<CardFilter>) => void
  clear: () => void
}

export const useFilterStore = create<FilterState>()((set) => ({
  ...EMPTY_FILTER,
  setFilter: (changes) => set(changes),
  clear: () => set(EMPTY_FILTER),
}))
