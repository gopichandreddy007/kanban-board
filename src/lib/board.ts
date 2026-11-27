import type { Board, Card, CardInput, Column } from './types'

// every function here returns a NEW board and never changes the old one.
// that keeps React happy and makes undo/redo as simple as keeping old boards around.

export function newId(): string {
  return crypto.randomUUID()
}

export function createBoard(name: string, columnTitles = ['To Do', 'In Progress', 'Done']): Board {
  return {
    id: newId(),
    name: name.trim() || 'Untitled board',
    columns: columnTitles.map((title) => ({ id: newId(), title, cardIds: [] })),
    cards: {},
  }
}

export function renameBoard(board: Board, name: string): Board {
  return { ...board, name: name.trim() || board.name }
}

function updateColumn(board: Board, columnId: string, change: (c: Column) => Column): Board {
  return { ...board, columns: board.columns.map((c) => (c.id === columnId ? change(c) : c)) }
}

export function findColumnOfCard(board: Board, cardId: string): Column | undefined {
  return board.columns.find((c) => c.cardIds.includes(cardId))
}

// ---------- cards ----------

export function addCard(board: Board, columnId: string, input: CardInput, id = newId()): Board {
  const card: Card = {
    id,
    title: input.title.trim(),
    description: input.description?.trim() ?? '',
    priority: input.priority ?? 'medium',
    labels: input.labels ?? [],
    dueDate: input.dueDate ?? null,
    createdAt: new Date().toISOString(),
  }
  const withCard = { ...board, cards: { ...board.cards, [id]: card } }
  return updateColumn(withCard, columnId, (c) => ({ ...c, cardIds: [...c.cardIds, id] }))
}

export function updateCard(board: Board, cardId: string, changes: Partial<CardInput>): Board {
  const card = board.cards[cardId]
  if (!card) return board
  const updated: Card = { ...card, ...changes, title: (changes.title ?? card.title).trim() || card.title }
  return { ...board, cards: { ...board.cards, [cardId]: updated } }
}

export function deleteCard(board: Board, cardId: string): Board {
  const cards = { ...board.cards }
  delete cards[cardId]
  return {
    ...board,
    cards,
    columns: board.columns.map((c) => ({ ...c, cardIds: c.cardIds.filter((id) => id !== cardId) })),
  }
}

// moves a card to a column at a position (works for the same column or another one)
export function moveCard(board: Board, cardId: string, toColumnId: string, toIndex: number): Board {
  const from = findColumnOfCard(board, cardId)
  const to = board.columns.find((c) => c.id === toColumnId)
  if (!from || !to) return board
  // dropped back where it was: nothing to do (and no empty undo step)
  if (from.id === to.id && from.cardIds.indexOf(cardId) === Math.min(toIndex, from.cardIds.length - 1)) return board

  // take the card out first, then put it in at the new spot
  const columns = board.columns.map((c) => ({ ...c, cardIds: c.cardIds.filter((id) => id !== cardId) }))
  return {
    ...board,
    columns: columns.map((c) => {
      if (c.id !== toColumnId) return c
      const ids = [...c.cardIds]
      const index = Math.max(0, Math.min(toIndex, ids.length))
      ids.splice(index, 0, cardId)
      return { ...c, cardIds: ids }
    }),
  }
}

// ---------- columns ----------

export function addColumn(board: Board, title: string, id = newId()): Board {
  return { ...board, columns: [...board.columns, { id, title: title.trim() || 'New column', cardIds: [] }] }
}

export function renameColumn(board: Board, columnId: string, title: string): Board {
  if (!title.trim()) return board
  return updateColumn(board, columnId, (c) => ({ ...c, title: title.trim() }))
}

// deleting a column also deletes its cards
export function deleteColumn(board: Board, columnId: string): Board {
  const column = board.columns.find((c) => c.id === columnId)
  if (!column) return board
  const cards = { ...board.cards }
  column.cardIds.forEach((id) => delete cards[id])
  return { ...board, cards, columns: board.columns.filter((c) => c.id !== columnId) }
}
