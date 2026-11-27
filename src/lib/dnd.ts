import type { Column } from './types'

// the column with this id, or the column that holds a card with this id
export function columnOf(columns: Column[], id: string): Column | undefined {
  return columns.find((c) => c.id === id || c.cardIds.includes(id))
}

// while dragging over ANOTHER column, move the card there right away so the user can see where it lands.
// `overId` can be a card (put it at that card's spot) or a column (put it at the end).
export function previewMove(columns: Column[], activeId: string, overId: string): Column[] {
  const from = columnOf(columns, activeId)
  const to = columnOf(columns, overId)
  if (!from || !to || from.id === to.id) return columns

  const overIndex = to.cardIds.indexOf(overId)
  const index = overIndex === -1 ? to.cardIds.length : overIndex

  return columns.map((c) => {
    if (c.id === from.id) return { ...c, cardIds: c.cardIds.filter((id) => id !== activeId) }
    if (c.id === to.id) {
      const ids = [...c.cardIds]
      ids.splice(index, 0, activeId)
      return { ...c, cardIds: ids }
    }
    return c
  })
}

// for keyboard dragging: the column to the left (-1) or right (+1) of the card, if there is one
export function neighbourColumnId(columns: Column[], activeId: string, direction: -1 | 1): string | null {
  const current = columnOf(columns, activeId)
  if (!current) return null
  const index = columns.findIndex((c) => c.id === current.id)
  return columns[index + direction]?.id ?? null
}

// where the card ends up when it is dropped: its column and its final position
export function dropTarget(columns: Column[], activeId: string, overId: string): { columnId: string; index: number } | null {
  const column = columnOf(columns, activeId)
  if (!column) return null
  const overIndex = column.cardIds.indexOf(overId)
  // dropped on a card in the same column: take that card's place. Otherwise stay where the preview put it
  const index = overIndex === -1 ? column.cardIds.indexOf(activeId) : overIndex
  return { columnId: column.id, index }
}
