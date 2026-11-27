import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import type { Card, Column } from '../lib/types'
import SortableCard from './SortableCard'
import AddCardForm from './AddCardForm'
import InlineEdit from './InlineEdit'
import { useBoardStore } from '../store/useBoardStore'

type Props = {
  column: Column
  cards: Card[] // the cards to show (may be filtered)
  dragDisabled?: boolean
  onOpenCard: (cardId: string) => void
}

function ColumnView({ column, cards, dragDisabled = false, onOpenCard }: Props) {
  // the whole column is a drop zone, so empty columns can receive cards too
  const { setNodeRef, isOver } = useDroppable({ id: column.id })
  const renameColumn = useBoardStore((s) => s.renameColumn)
  const deleteColumn = useBoardStore((s) => s.deleteColumn)

  function remove() {
    const warning = cards.length > 0 ? ` and its ${cards.length} card${cards.length === 1 ? '' : 's'}` : ''
    if (confirm(`Delete "${column.title}"${warning}? You can undo this.`)) deleteColumn(column.id)
  }

  return (
    <section
      aria-label={column.title}
      className={`flex max-h-full w-72 shrink-0 snap-center flex-col rounded-2xl bg-slate-900 ring-1 transition ${
        isOver ? 'ring-violet-400/60' : 'ring-white/10'
      }`}
    >
      <header className="group flex items-center gap-2 px-2 pt-3 pb-2">
        <h2 className="flex min-w-0 flex-1 font-semibold">
          <InlineEdit value={column.title} onSave={(title) => renameColumn(column.id, title)} label="Rename column" className="flex-1" />
        </h2>
        <span className="rounded-full bg-white/10 px-2 text-xs text-slate-300">{cards.length}</span>
        <button
          onClick={remove}
          aria-label={`Delete column ${column.title}`}
          title="Delete column"
          className="rounded-md px-1 text-sm text-slate-500 opacity-0 transition group-hover:opacity-100 hover:text-rose-400 focus:opacity-100"
        >
          🗑
        </button>
      </header>

      <SortableContext items={cards.map((c) => c.id)} strategy={verticalListSortingStrategy}>
        <div ref={setNodeRef} className="flex min-h-16 flex-1 flex-col gap-2 overflow-y-auto px-3 pb-2">
          {cards.map((card) => (
            <SortableCard key={card.id} card={card} disabled={dragDisabled} onOpen={() => onOpenCard(card.id)} />
          ))}
          {cards.length === 0 && (
            <p className="rounded-xl border border-dashed border-white/10 py-6 text-center text-xs text-slate-500">
              {dragDisabled ? 'No matching cards' : 'Drop cards here'}
            </p>
          )}
        </div>
      </SortableContext>

      <footer className="px-3 pb-3">
        <AddCardForm columnId={column.id} />
      </footer>
    </section>
  )
}

export default ColumnView
