import type { Card, Column } from '../lib/types'
import CardItem from './CardItem'
import AddCardForm from './AddCardForm'

type Props = {
  column: Column
  cards: Card[]
  onOpenCard: (cardId: string) => void
}

function ColumnView({ column, cards, onOpenCard }: Props) {
  return (
    <section className="flex max-h-full w-72 shrink-0 flex-col rounded-2xl bg-slate-900 ring-1 ring-white/10">
      <header className="flex items-center gap-2 px-3 pt-3 pb-2">
        <h2 className="flex-1 truncate font-semibold">{column.title}</h2>
        <span className="rounded-full bg-white/10 px-2 text-xs text-slate-300">{cards.length}</span>
      </header>

      <div className="flex min-h-16 flex-1 flex-col gap-2 overflow-y-auto px-3 pb-2">
        {cards.map((card) => (
          <CardItem key={card.id} card={card} onOpen={() => onOpenCard(card.id)} />
        ))}
      </div>

      <footer className="px-3 pb-3">
        <AddCardForm columnId={column.id} />
      </footer>
    </section>
  )
}

export default ColumnView
