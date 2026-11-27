import { useState } from 'react'
import { useActiveBoard, useBoardStore } from '../store/useBoardStore'
import InlineEdit from './InlineEdit'

// pick, create, rename and delete boards
function BoardSwitcher() {
  const board = useActiveBoard()
  const boards = useBoardStore((s) => s.boards)
  const switchBoard = useBoardStore((s) => s.switchBoard)
  const createBoard = useBoardStore((s) => s.createBoard)
  const renameBoard = useBoardStore((s) => s.renameBoard)
  const deleteBoard = useBoardStore((s) => s.deleteBoard)
  const [creating, setCreating] = useState(false)
  const [name, setName] = useState('')

  function create() {
    if (name.trim()) createBoard(name)
    setName('')
    setCreating(false)
  }

  function remove() {
    if (confirm(`Delete the board "${board.name}" and all its cards? You can undo this.`)) deleteBoard(board.id)
  }

  return (
    <div className="flex min-w-0 items-center gap-2">
      <select
        value={board.id}
        onChange={(e) => switchBoard(e.target.value)}
        aria-label="Choose board"
        className="max-w-40 rounded-lg bg-slate-800 px-2 py-1.5 text-sm outline-none ring-1 ring-white/10 focus:ring-violet-400"
      >
        {boards.map((b) => (
          <option key={b.id} value={b.id}>
            {b.name}
          </option>
        ))}
      </select>

      <span className="hidden font-semibold sm:inline">
        <InlineEdit value={board.name} onSave={renameBoard} label="Rename board" />
      </span>

      {creating ? (
        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') create()
            if (e.key === 'Escape') setCreating(false)
          }}
          onBlur={create}
          placeholder="New board name"
          aria-label="New board name"
          className="w-36 rounded-lg bg-slate-800 px-2 py-1.5 text-sm outline-none ring-1 ring-violet-400"
        />
      ) : (
        <button
          onClick={() => setCreating(true)}
          title="New board"
          aria-label="New board"
          className="rounded-lg px-2.5 py-1.5 text-sm text-slate-300 ring-1 ring-white/10 hover:bg-white/10"
        >
          + Board
        </button>
      )}

      {boards.length > 1 && (
        <button onClick={remove} aria-label="Delete this board" title="Delete this board" className="px-1 text-sm text-slate-500 hover:text-rose-400">
          🗑
        </button>
      )}
    </div>
  )
}

export default BoardSwitcher
