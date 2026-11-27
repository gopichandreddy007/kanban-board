import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { KeyboardEvent } from 'react'
import type { Card } from '../lib/types'
import CardItem from './CardItem'

type Props = {
  card: Card
  disabled?: boolean // no dragging, e.g. while filtering
  onOpen: () => void
}

// a card that can be dragged with the mouse, touch or keyboard
function SortableCard({ card, disabled = false, onOpen }: Props) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: card.id, disabled })

  // Space picks the card up (dnd-kit), Enter opens it for editing
  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === 'Enter' && !isDragging) {
      e.preventDefault()
      onOpen()
      return
    }
    listeners?.onKeyDown?.(e)
  }

  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      onKeyDown={onKeyDown}
      data-card-id={card.id}
      aria-label={disabled ? `${card.title}. Press Enter to edit` : `${card.title}. Press Space to move, Enter to edit`}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      // the original stays in place as a faded "ghost" while the overlay follows the pointer
      className={`touch-manipulation rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${
        isDragging ? 'opacity-30' : ''
      }`}
    >
      <CardItem card={card} onOpen={onOpen} />
    </div>
  )
}

export default SortableCard
