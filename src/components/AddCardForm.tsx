import { useState, type FormEvent, type KeyboardEvent } from 'react'
import { useBoardStore } from '../store/useBoardStore'

function AddCardForm({ columnId }: { columnId: string }) {
  const addCard = useBoardStore((s) => s.addCard)
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')

  function submit(e?: FormEvent) {
    e?.preventDefault()
    if (!title.trim()) return
    addCard(columnId, { title })
    setTitle('') // stay open so you can add several cards in a row
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    // Enter adds the card, Shift+Enter makes a new line, Escape closes
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      submit()
    } else if (e.key === 'Escape') {
      setOpen(false)
      setTitle('')
    }
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="w-full rounded-lg px-2 py-1.5 text-left text-sm text-slate-400 hover:bg-white/5 hover:text-white"
      >
        + Add a card
      </button>
    )
  }

  return (
    <form onSubmit={submit} className="space-y-2">
      <textarea
        autoFocus
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder="What needs to be done?"
        aria-label="Card title"
        rows={2}
        className="w-full resize-none rounded-lg bg-slate-800 p-2 text-sm outline-none ring-1 ring-violet-400/60 placeholder:text-slate-500"
      />
      <div className="flex items-center gap-2">
        <button type="submit" className="rounded-lg bg-violet-500 px-3 py-1.5 text-sm font-medium text-white hover:bg-violet-400">
          Add card
        </button>
        <button
          type="button"
          onClick={() => {
            setOpen(false)
            setTitle('')
          }}
          className="px-2 text-sm text-slate-400 hover:text-white"
        >
          Cancel
        </button>
      </div>
    </form>
  )
}

export default AddCardForm
