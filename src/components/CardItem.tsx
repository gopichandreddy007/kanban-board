import { dueStatus, shortDate } from '../lib/dates'
import { DUE_STYLES, PRIORITY_STYLES, labelColor } from '../lib/styles'
import type { Card } from '../lib/types'

type Props = {
  card: Card
  onOpen?: () => void
}

function CardItem({ card, onOpen }: Props) {
  const priority = PRIORITY_STYLES[card.priority]
  const due = card.dueDate ? dueStatus(card.dueDate) : null

  return (
    <article
      onClick={onOpen}
      className="cursor-pointer rounded-xl border border-white/10 bg-slate-800 p-3 shadow-sm transition hover:border-violet-400/50 hover:bg-slate-700/80"
    >
      {card.labels.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-1">
          {card.labels.map((label) => (
            <span key={label} className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${labelColor(label)}`}>
              {label}
            </span>
          ))}
        </div>
      )}

      <h3 className="text-sm font-medium leading-snug break-words">{card.title}</h3>
      {card.description && <p className="mt-1 line-clamp-2 text-xs text-slate-400">{card.description}</p>}

      <div className="mt-3 flex items-center gap-2 text-xs">
        <span className="flex items-center gap-1.5 text-slate-400" title={`${priority.label} priority`}>
          <span className={`h-2 w-2 rounded-full ${priority.dot}`} />
          {priority.label}
        </span>
        {card.dueDate && due && (
          <span className={`ml-auto rounded-md px-2 py-0.5 ${DUE_STYLES[due]}`} title={`Due ${card.dueDate}`}>
            {due === 'overdue' ? '⚠ ' : '📅 '}
            {due === 'today' ? 'Today' : shortDate(card.dueDate)}
          </span>
        )}
      </div>
    </article>
  )
}

export default CardItem
