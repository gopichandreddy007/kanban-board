import { describe, it, expect, beforeEach } from 'vitest'
import { useBoardStore, initialData } from './useBoardStore'

const store = () => useBoardStore.getState()
const active = () => store().boards.find((b) => b.id === store().activeBoardId)!
const firstColumn = () => active().columns[0]

beforeEach(() => {
  // start every test from a fresh demo board
  useBoardStore.setState(initialData())
})

describe('board store', () => {
  it('starts with a demo board', () => {
    expect(store().boards).toHaveLength(1)
    expect(active().name).toBe('My first board')
    expect(Object.keys(active().cards).length).toBeGreaterThan(0)
  })

  it('adds a card to the active board', () => {
    const before = firstColumn().cardIds.length
    store().addCard(firstColumn().id, { title: 'New task' })
    expect(firstColumn().cardIds).toHaveLength(before + 1)
    const id = firstColumn().cardIds.at(-1)!
    expect(active().cards[id].title).toBe('New task')
  })

  it('moves a card between columns', () => {
    const cardId = firstColumn().cardIds[0]
    const done = active().columns[2]
    store().moveCard(cardId, done.id, 0)
    expect(active().columns[2].cardIds[0]).toBe(cardId)
    expect(firstColumn().cardIds).not.toContain(cardId)
  })

  describe('undo and redo', () => {
    it('undoes and redoes a change', () => {
      const before = firstColumn().cardIds.length
      store().addCard(firstColumn().id, { title: 'Oops' })
      store().undo()
      expect(firstColumn().cardIds).toHaveLength(before)
      store().redo()
      expect(firstColumn().cardIds).toHaveLength(before + 1)
    })

    it('a new change clears redo', () => {
      store().addCard(firstColumn().id, { title: 'One' })
      store().undo()
      store().addCard(firstColumn().id, { title: 'Two' })
      expect(store().future).toHaveLength(0)
    })

    it('does nothing with no history', () => {
      const boards = store().boards
      store().undo()
      store().redo()
      expect(store().boards).toBe(boards)
    })

    it('does not add an undo step when nothing changed', () => {
      store().renameColumn(firstColumn().id, '   ') // empty name is ignored
      expect(store().past).toHaveLength(0)
    })
  })

  describe('boards', () => {
    it('creates a board and switches to it', () => {
      store().createBoard('Work')
      expect(store().boards).toHaveLength(2)
      expect(active().name).toBe('Work')
      expect(active().columns).toHaveLength(3)
    })

    it('switches boards without adding an undo step', () => {
      const firstId = store().activeBoardId
      store().createBoard('Work')
      const steps = store().past.length
      store().switchBoard(firstId)
      expect(store().activeBoardId).toBe(firstId)
      expect(store().past).toHaveLength(steps)
    })

    it('deletes a board but always keeps one', () => {
      const firstId = store().activeBoardId
      store().deleteBoard(firstId)
      expect(store().boards).toHaveLength(1) // can't delete the last board

      store().createBoard('Work')
      store().deleteBoard(store().activeBoardId)
      expect(store().boards).toHaveLength(1)
      expect(store().activeBoardId).toBe(firstId)
    })

    it('can undo deleting a board', () => {
      store().createBoard('Work')
      store().deleteBoard(store().activeBoardId)
      store().undo()
      expect(store().boards.map((b) => b.name)).toContain('Work')
    })
  })

  it('saves boards to localStorage but not the history', () => {
    store().addCard(firstColumn().id, { title: 'Saved' })
    const saved = JSON.parse(localStorage.getItem('flowboard')!)
    expect(saved.state.boards).toHaveLength(1)
    expect(saved.state.past).toBeUndefined()
  })
})
