import { useState, type FormEvent } from 'react'
import { useBoardStore } from '../store/useBoardStore'

function AddColumn() {
  const addColumn = useBoardStore((s) => s.addColumn)
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')

  function submit(e: FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    addColumn(title)
    setTitle('')
    setOpen(false)
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="w-72 shrink-0 rounded-2xl border-2 border-dashed border-white/10 p-3 text-left text-sm text-slate-400 hover:border-violet-400/50 hover:text-white"
      >
        + Add column
      </button>
    )
  }

  return (
    <form onSubmit={submit} className="w-72 shrink-0 space-y-2 rounded-2xl bg-slate-900 p-3 ring-1 ring-white/10">
      <input
        autoFocus
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
        placeholder="Column name, e.g. Review"
        aria-label="Column name"
        className="w-full rounded-lg bg-slate-800 px-3 py-2 text-sm outline-none ring-1 ring-violet-400/60 placeholder:text-slate-500"
      />
      <div className="flex gap-2">
        <button type="submit" className="rounded-lg bg-violet-500 px-3 py-1.5 text-sm font-medium text-white hover:bg-violet-400">
          Add column
        </button>
        <button type="button" onClick={() => setOpen(false)} className="px-2 text-sm text-slate-400 hover:text-white">
          Cancel
        </button>
      </div>
    </form>
  )
}

export default AddColumn
