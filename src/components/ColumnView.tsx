import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import type { Card, Column } from '../lib/types'
import SortableCard from './SortableCard'
import AddCardForm from './AddCardForm'

type Props = {
  column: Column
  cards: Card[]
  onOpenCard: (cardId: string) => void
}

function ColumnView({ column, cards, onOpenCard }: Props) {
  // the whole column is a drop zone, so empty columns can receive cards too
  const { setNodeRef, isOver } = useDroppable({ id: column.id })

  return (
    <section
      aria-label={column.title}
      className={`flex max-h-full w-72 shrink-0 flex-col rounded-2xl bg-slate-900 ring-1 transition ${
        isOver ? 'ring-violet-400/60' : 'ring-white/10'
      }`}
    >
      <header className="flex items-center gap-2 px-3 pt-3 pb-2">
        <h2 className="flex-1 truncate font-semibold">{column.title}</h2>
        <span className="rounded-full bg-white/10 px-2 text-xs text-slate-300">{cards.length}</span>
      </header>

      <SortableContext items={column.cardIds} strategy={verticalListSortingStrategy}>
        <div ref={setNodeRef} className="flex min-h-16 flex-1 flex-col gap-2 overflow-y-auto px-3 pb-2">
          {cards.map((card) => (
            <SortableCard key={card.id} card={card} onOpen={() => onOpenCard(card.id)} />
          ))}
          {cards.length === 0 && (
            <p className="rounded-xl border border-dashed border-white/10 py-6 text-center text-xs text-slate-500">
              Drop cards here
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
