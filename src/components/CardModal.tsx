import { useEffect, useState, type FormEvent, type KeyboardEvent } from 'react'
import { useBoardStore } from '../store/useBoardStore'
import { PRIORITIES, PRIORITY_STYLES, labelColor } from '../lib/styles'
import type { Card } from '../lib/types'

type Props = {
  card: Card
  columnTitle: string
  onClose: () => void
}

function CardModal({ card, columnTitle, onClose }: Props) {
  const updateCard = useBoardStore((s) => s.updateCard)
  const deleteCard = useBoardStore((s) => s.deleteCard)

  // edit a copy, and only save when the user clicks Save
  const [draft, setDraft] = useState(card)
  const [labelInput, setLabelInput] = useState('')

  // Escape closes the window
  useEffect(() => {
    function onKey(e: globalThis.KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  function save(e: FormEvent) {
    e.preventDefault()
    updateCard(card.id, {
      title: draft.title,
      description: draft.description,
      priority: draft.priority,
      dueDate: draft.dueDate,
      labels: draft.labels,
    })
    onClose()
  }

  function remove() {
    if (confirm(`Delete "${card.title}"?`)) {
      deleteCard(card.id)
      onClose()
    }
  }

  function addLabel(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key !== 'Enter' && e.key !== ',') return
    e.preventDefault()
    const label = labelInput.trim().toLowerCase()
    if (label && !draft.labels.includes(label)) {
      setDraft((d) => ({ ...d, labels: [...d.labels, label] }))
    }
    setLabelInput('')
  }

  return (
    // clicking the dark background closes the window
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-4 pt-16" onClick={onClose}>
      <form
        role="dialog"
        aria-modal="true"
        aria-label="Edit card"
        onSubmit={save}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg space-y-4 rounded-2xl bg-slate-900 p-5 shadow-2xl ring-1 ring-white/10"
      >
        <div className="flex items-start gap-2">
          <p className="flex-1 text-xs text-slate-400">
            in <strong className="text-slate-300">{columnTitle}</strong>
          </p>
          <button type="button" onClick={onClose} aria-label="Close" className="text-slate-400 hover:text-white">
            ✕
          </button>
        </div>

        <label className="block">
          <span className="mb-1 block text-xs font-medium text-slate-400">Title</span>
          <input
            autoFocus
            value={draft.title}
            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
            className="w-full rounded-lg bg-slate-800 px-3 py-2 font-medium outline-none ring-1 ring-white/10 focus:ring-violet-400"
          />
        </label>

        <label className="block">
          <span className="mb-1 block text-xs font-medium text-slate-400">Description</span>
          <textarea
            value={draft.description}
            onChange={(e) => setDraft({ ...draft, description: e.target.value })}
            rows={4}
            placeholder="Add more details..."
            className="w-full resize-y rounded-lg bg-slate-800 px-3 py-2 text-sm outline-none ring-1 ring-white/10 placeholder:text-slate-500 focus:ring-violet-400"
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <fieldset>
            <legend className="mb-1 text-xs font-medium text-slate-400">Priority</legend>
            <div className="flex gap-1.5">
              {PRIORITIES.map((p) => (
                <button
                  key={p}
                  type="button"
                  aria-pressed={draft.priority === p}
                  onClick={() => setDraft({ ...draft, priority: p })}
                  className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-sm ring-1 ${
                    draft.priority === p ? 'bg-white/10 ring-violet-400' : 'ring-white/10 hover:bg-white/5'
                  }`}
                >
                  <span className={`h-2 w-2 rounded-full ${PRIORITY_STYLES[p].dot}`} />
                  {PRIORITY_STYLES[p].label}
                </button>
              ))}
            </div>
          </fieldset>

          <label className="block">
            <span className="mb-1 block text-xs font-medium text-slate-400">Due date</span>
            <div className="flex gap-2">
              <input
                type="date"
                value={draft.dueDate ?? ''}
                onChange={(e) => setDraft({ ...draft, dueDate: e.target.value || null })}
                className="flex-1 rounded-lg bg-slate-800 px-3 py-1.5 text-sm outline-none ring-1 ring-white/10 focus:ring-violet-400 [color-scheme:dark]"
              />
              {draft.dueDate && (
                <button
                  type="button"
                  onClick={() => setDraft({ ...draft, dueDate: null })}
                  className="text-xs text-slate-400 hover:text-white"
                >
                  Clear
                </button>
              )}
            </div>
          </label>
        </div>

        <div>
          <span className="mb-1 block text-xs font-medium text-slate-400">Labels</span>
          <div className="flex flex-wrap items-center gap-1.5 rounded-lg bg-slate-800 p-2 ring-1 ring-white/10">
            {draft.labels.map((label) => (
              <span key={label} className={`flex items-center gap-1 rounded-md px-2 py-0.5 text-xs ${labelColor(label)}`}>
                {label}
                <button
                  type="button"
                  aria-label={`Remove label ${label}`}
                  onClick={() => setDraft((d) => ({ ...d, labels: d.labels.filter((l) => l !== label) }))}
                  className="opacity-70 hover:opacity-100"
                >
                  ✕
                </button>
              </span>
            ))}
            <input
              value={labelInput}
              onChange={(e) => setLabelInput(e.target.value)}
              onKeyDown={addLabel}
              placeholder={draft.labels.length ? '' : 'Type a label and press Enter'}
              aria-label="New label"
              className="min-w-24 flex-1 bg-transparent text-sm outline-none placeholder:text-slate-500"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 pt-2">
          <button type="button" onClick={remove} className="rounded-lg px-3 py-2 text-sm text-rose-400 hover:bg-rose-500/10">
            🗑 Delete
          </button>
          <div className="flex-1" />
          <button type="button" onClick={onClose} className="rounded-lg px-4 py-2 text-sm text-slate-300 hover:bg-white/5">
            Cancel
          </button>
          <button type="submit" className="rounded-lg bg-violet-500 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-400">
            Save
          </button>
        </div>
      </form>
    </div>
  )
}

export default CardModal
