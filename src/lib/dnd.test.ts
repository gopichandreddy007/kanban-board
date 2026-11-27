import { describe, it, expect } from 'vitest'
import { columnOf, previewMove, dropTarget, neighbourColumnId } from './dnd'
import type { Column } from './types'

const columns: Column[] = [
  { id: 'todo', title: 'To Do', cardIds: ['a', 'b', 'c'] },
  { id: 'doing', title: 'Doing', cardIds: ['d'] },
  { id: 'done', title: 'Done', cardIds: [] },
]

describe('columnOf', () => {
  it('finds a column by its own id or by a card in it', () => {
    expect(columnOf(columns, 'done')?.id).toBe('done')
    expect(columnOf(columns, 'b')?.id).toBe('todo')
    expect(columnOf(columns, 'x')).toBeUndefined()
  })
})

describe('previewMove', () => {
  it('moves a card into another column at the hovered card', () => {
    const result = previewMove(columns, 'a', 'd')
    expect(result[0].cardIds).toEqual(['b', 'c'])
    expect(result[1].cardIds).toEqual(['a', 'd'])
  })

  it('moves a card to the end when hovering a column (even an empty one)', () => {
    const result = previewMove(columns, 'b', 'done')
    expect(result[2].cardIds).toEqual(['b'])
  })

  it('does nothing inside the same column (sorting handles that)', () => {
    expect(previewMove(columns, 'a', 'c')).toBe(columns)
  })
})

describe('neighbourColumnId', () => {
  it('finds the column to the left or right', () => {
    expect(neighbourColumnId(columns, 'a', 1)).toBe('doing')
    expect(neighbourColumnId(columns, 'd', 1)).toBe('done')
    expect(neighbourColumnId(columns, 'd', -1)).toBe('todo')
  })

  it('returns null at the edges', () => {
    expect(neighbourColumnId(columns, 'a', -1)).toBeNull()
    expect(neighbourColumnId(previewMove(columns, 'a', 'done'), 'a', 1)).toBeNull()
  })
})

describe('dropTarget', () => {
  it('takes the place of the card it was dropped on', () => {
    expect(dropTarget(columns, 'a', 'c')).toEqual({ columnId: 'todo', index: 2 })
    expect(dropTarget(columns, 'c', 'a')).toEqual({ columnId: 'todo', index: 0 })
  })

  it('stays where it is when dropped on its own column', () => {
    const moved = previewMove(columns, 'a', 'done')
    expect(dropTarget(moved, 'a', 'done')).toEqual({ columnId: 'done', index: 0 })
  })
})
