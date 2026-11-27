import { useState, type KeyboardEvent } from 'react'

type Props = {
  value: string
  onSave: (value: string) => void
  label: string // for screen readers, e.g. "Rename column"
  className?: string
}

// shows text as a button; click it to edit in place. Enter or clicking away saves, Escape cancels
function InlineEdit({ value, onSave, label, className = '' }: Props) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(value)

  function start() {
    setDraft(value)
    setEditing(true)
  }

  function finish() {
    setEditing(false)
    if (draft.trim() && draft.trim() !== value) onSave(draft)
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') finish()
    if (e.key === 'Escape') setEditing(false)
  }

  if (editing) {
    return (
      <input
        autoFocus
        aria-label={label}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={finish}
        onKeyDown={onKeyDown}
        onFocus={(e) => e.target.select()}
        className={`min-w-0 rounded-md bg-slate-800 px-1.5 outline-none ring-1 ring-violet-400 ${className}`}
      />
    )
  }

  return (
    // aria-label tells screen readers this is editable, not just text
    <button onClick={start} aria-label={`${label}: ${value}`} title={`${label} (click to edit)`} className={`min-w-0 truncate rounded-md px-1.5 text-left hover:bg-white/5 ${className}`}>
      {value}
    </button>
  )
}

export default InlineEdit
