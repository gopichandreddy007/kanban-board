import { describe, it, expect } from 'vitest'
import {
  createBoard,
  renameBoard,
  addCard,
  updateCard,
  deleteCard,
  moveCard,
  addColumn,
  renameColumn,
  deleteColumn,
  findColumnOfCard,
} from './board'
import type { Board } from './types'

// a board with three columns and cards a, b, c in the first one
function sampleBoard(): Board {
  let board = createBoard('Test')
  const todo = board.columns[0].id
  board = addCard(board, todo, { title: 'A' }, 'a')
  board = addCard(board, todo, { title: 'B' }, 'b')
  board = addCard(board, todo, { title: 'C' }, 'c')
  return board
}

const ids = (board: Board, col: number) => board.columns[col].cardIds

describe('createBoard', () => {
  it('starts with To Do, In Progress and Done', () => {
    const board = createBoard('  My board ')
    expect(board.name).toBe('My board')
    expect(board.columns.map((c) => c.title)).toEqual(['To Do', 'In Progress', 'Done'])
  })

  it('gets a default name when empty', () => {
    expect(createBoard('  ').name).toBe('Untitled board')
  })
})

describe('renameBoard', () => {
  it('ignores an empty name', () => {
    const board = createBoard('Work')
    expect(renameBoard(board, ' ').name).toBe('Work')
    expect(renameBoard(board, 'Home').name).toBe('Home')
  })
})

describe('cards', () => {
  it('adds cards to the end of a column with defaults', () => {
    const board = sampleBoard()
    expect(ids(board, 0)).toEqual(['a', 'b', 'c'])
    expect(board.cards.a).toMatchObject({ title: 'A', priority: 'medium', labels: [], dueDate: null })
  })

  it('updates a card without touching the old board', () => {
    const before = sampleBoard()
    const after = updateCard(before, 'a', { title: 'A2', priority: 'high' })
    expect(after.cards.a).toMatchObject({ title: 'A2', priority: 'high' })
    expect(before.cards.a.title).toBe('A')
  })

  it('keeps the old title if the new one is empty', () => {
    expect(updateCard(sampleBoard(), 'a', { title: '   ' }).cards.a.title).toBe('A')
  })

  it('deletes a card from the cards and from its column', () => {
    const board = deleteCard(sampleBoard(), 'b')
    expect(board.cards.b).toBeUndefined()
    expect(ids(board, 0)).toEqual(['a', 'c'])
  })
})

describe('moveCard', () => {
  it('reorders inside the same column', () => {
    const board = sampleBoard()
    expect(ids(moveCard(board, 'c', board.columns[0].id, 0), 0)).toEqual(['c', 'a', 'b'])
    expect(ids(moveCard(board, 'a', board.columns[0].id, 2), 0)).toEqual(['b', 'c', 'a'])
  })

  it('moves to another column at a position', () => {
    let board = sampleBoard()
    const doing = board.columns[1].id
    board = moveCard(board, 'a', doing, 0)
    board = moveCard(board, 'c', doing, 0)
    expect(ids(board, 0)).toEqual(['b'])
    expect(ids(board, 1)).toEqual(['c', 'a'])
    expect(findColumnOfCard(board, 'a')?.title).toBe('In Progress')
  })

  it('puts the card at the end when the index is too big', () => {
    const board = sampleBoard()
    expect(ids(moveCard(board, 'a', board.columns[0].id, 99), 0)).toEqual(['b', 'c', 'a'])
  })

  it('returns the same board when the card is dropped where it was', () => {
    const board = sampleBoard()
    expect(moveCard(board, 'b', board.columns[0].id, 1)).toBe(board)
    expect(moveCard(board, 'c', board.columns[0].id, 99)).toBe(board)
  })

  it('ignores unknown cards or columns', () => {
    const board = sampleBoard()
    expect(moveCard(board, 'nope', board.columns[1].id, 0)).toBe(board)
    expect(moveCard(board, 'a', 'nope', 0)).toBe(board)
  })
})

describe('columns', () => {
  it('adds and renames a column', () => {
    let board = addColumn(sampleBoard(), 'Review', 'r')
    expect(board.columns.map((c) => c.title)).toEqual(['To Do', 'In Progress', 'Done', 'Review'])
    board = renameColumn(board, 'r', 'QA')
    expect(board.columns[3].title).toBe('QA')
    expect(renameColumn(board, 'r', '  ').columns[3].title).toBe('QA')
  })

  it('deleting a column also deletes its cards', () => {
    const board = sampleBoard()
    const after = deleteColumn(board, board.columns[0].id)
    expect(after.columns).toHaveLength(2)
    expect(Object.keys(after.cards)).toEqual([])
  })
})
