import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import * as ops from '../lib/board'
import { demoBoard } from '../lib/demo'
import type { Board, CardInput } from '../lib/types'

// what undo/redo can go back to
type Snapshot = { boards: Board[]; activeBoardId: string }

type BoardState = Snapshot & {
  past: Snapshot[]
  future: Snapshot[]

  // cards
  addCard: (columnId: string, input: CardInput) => void
  updateCard: (cardId: string, changes: Partial<CardInput>) => void
  deleteCard: (cardId: string) => void
  moveCard: (cardId: string, toColumnId: string, toIndex: number) => void
  // columns
  addColumn: (title: string) => void
  renameColumn: (columnId: string, title: string) => void
  deleteColumn: (columnId: string) => void
  // boards
  createBoard: (name: string) => void
  renameBoard: (name: string) => void
  deleteBoard: (boardId: string) => void
  switchBoard: (boardId: string) => void
  // history
  undo: () => void
  redo: () => void
}

const HISTORY_LIMIT = 50

export function initialData(): Snapshot & { past: Snapshot[]; future: Snapshot[] } {
  const board = demoBoard()
  return { boards: [board], activeBoardId: board.id, past: [], future: [] }
}

export const useBoardStore = create<BoardState>()(
  persist(
    (set, get) => {
      // saves the current state for undo, then applies a change. Any new change clears redo
      function commit(next: Snapshot) {
        const { boards, activeBoardId, past } = get()
        set({ ...next, past: [...past, { boards, activeBoardId }].slice(-HISTORY_LIMIT), future: [] })
      }

      // runs one of the board functions on the active board
      function changeActive(fn: (board: Board) => Board) {
        const { boards, activeBoardId } = get()
        const board = boards.find((b) => b.id === activeBoardId)
        if (!board) return
        const updated = fn(board)
        if (updated === board) return // nothing changed, don't add an undo step
        commit({ boards: boards.map((b) => (b.id === activeBoardId ? updated : b)), activeBoardId })
      }

      return {
        ...initialData(),

        addCard: (columnId, input) => changeActive((b) => ops.addCard(b, columnId, input)),
        updateCard: (cardId, changes) => changeActive((b) => ops.updateCard(b, cardId, changes)),
        deleteCard: (cardId) => changeActive((b) => ops.deleteCard(b, cardId)),
        moveCard: (cardId, toColumnId, toIndex) => changeActive((b) => ops.moveCard(b, cardId, toColumnId, toIndex)),

        addColumn: (title) => changeActive((b) => ops.addColumn(b, title)),
        renameColumn: (columnId, title) => changeActive((b) => ops.renameColumn(b, columnId, title)),
        deleteColumn: (columnId) => changeActive((b) => ops.deleteColumn(b, columnId)),

        createBoard: (name) => {
          const board = ops.createBoard(name)
          commit({ boards: [...get().boards, board], activeBoardId: board.id })
        },
        renameBoard: (name) => changeActive((b) => ops.renameBoard(b, name)),
        deleteBoard: (boardId) => {
          const { boards, activeBoardId } = get()
          if (boards.length <= 1) return // always keep one board
          const rest = boards.filter((b) => b.id !== boardId)
          commit({ boards: rest, activeBoardId: boardId === activeBoardId ? rest[0].id : activeBoardId })
        },
        // switching boards is not something you'd want to undo
        switchBoard: (boardId) => set({ activeBoardId: boardId }),

        undo: () => {
          const { past, future, boards, activeBoardId } = get()
          const previous = past.at(-1)
          if (!previous) return
          set({ ...previous, past: past.slice(0, -1), future: [{ boards, activeBoardId }, ...future] })
        },
        redo: () => {
          const { past, future, boards, activeBoardId } = get()
          const next = future[0]
          if (!next) return
          set({ ...next, past: [...past, { boards, activeBoardId }], future: future.slice(1) })
        },
      }
    },
    {
      name: 'flowboard',
      // only save the boards, not the undo history
      partialize: (state) => ({ boards: state.boards, activeBoardId: state.activeBoardId }),
    },
  ),
)

// the board that is open right now
export function useActiveBoard(): Board {
  return useBoardStore((s) => s.boards.find((b) => b.id === s.activeBoardId) ?? s.boards[0])
}
