import { useCallback, useEffect, useRef, useState } from 'react'
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  closestCorners,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
  type KeyboardCoordinateGetter,
} from '@dnd-kit/core'
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable'
import { useActiveBoard, useBoardStore } from '../store/useBoardStore'
import { findColumnOfCard } from '../lib/board'
import { columnOf, dropTarget, neighbourColumnId, previewMove } from '../lib/dnd'
import type { Column } from '../lib/types'
import ColumnView from './ColumnView'
import CardItem from './CardItem'
import CardModal from './CardModal'
import AddColumn from './AddColumn'
import { useFilterStore } from '../store/useFilterStore'
import { isFiltering, matchesFilter } from '../lib/filter'

function BoardView() {
  const board = useActiveBoard()
  const moveCard = useBoardStore((s) => s.moveCard)
  const [openCardId, setOpenCardId] = useState<string | null>(null)
  const closeCard = useCallback(() => setOpenCardId(null), [])

  // search and filters from the bar above the board
  const text = useFilterStore((s) => s.text)
  const priority = useFilterStore((s) => s.priority)
  const label = useFilterStore((s) => s.label)
  const filter = { text, priority, label }
  const filtering = isFiltering(filter)

  // while dragging we show a preview copy of the columns, and only save once the card is dropped.
  // that way one drag = one undo step
  const [activeId, setActiveId] = useState<string | null>(null)
  const [previewColumns, setPreviewColumns] = useState<Column[] | null>(null)
  const columns = previewColumns ?? board.columns

  // the keyboard handler below runs outside React's render, so it reads the newest columns from a ref
  const columnsRef = useRef(columns)
  useEffect(() => {
    columnsRef.current = columns
  }, [columns])

  // dnd-kit's default keyboard moves only work inside one list.
  // Left/Right jump to the next column, Up/Down use the normal sorting moves
  const coordinateGetter: KeyboardCoordinateGetter = useCallback((event, args) => {
    const direction = event.code === 'ArrowRight' ? 1 : event.code === 'ArrowLeft' ? -1 : 0
    if (direction === 0) return sortableKeyboardCoordinates(event, args)

    event.preventDefault()
    const { active, droppableRects, collisionRect } = args.context
    if (!active || !collisionRect) return undefined
    const targetId = neighbourColumnId(columnsRef.current, String(active.id), direction)
    const target = targetId ? droppableRects.get(targetId) : undefined
    if (!target) return undefined
    // move the card to the top of the next column
    return { x: target.left + (target.width - collisionRect.width) / 2, y: target.top }
  }, [])

  const sensors = useSensors(
    // mouse: move 5px before a drag starts, so a normal click still opens the card
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
    // touch: press and hold for a moment, so swiping still scrolls the board
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 6 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter,
      keyboardCodes: { start: ['Space'], cancel: ['Escape'], end: ['Space', 'Enter'] },
    }),
  )

  function onDragStart({ active }: DragStartEvent) {
    setActiveId(String(active.id))
    setPreviewColumns(board.columns)
  }

  function onDragOver({ active, over }: DragOverEvent) {
    if (!over) return
    setPreviewColumns((cols) => (cols ? previewMove(cols, String(active.id), String(over.id)) : cols))
  }

  function onDragEnd({ active, over }: DragEndEvent) {
    const cardId = String(active.id)
    if (over && previewColumns) {
      const target = dropTarget(previewColumns, cardId, String(over.id))
      if (target) moveCard(cardId, target.columnId, target.index)
    }
    setActiveId(null)
    setPreviewColumns(null)
    // a card moved to another column is drawn again from scratch and loses keyboard focus.
    // put the focus back on it, so keyboard users can keep going
    requestAnimationFrame(() => {
      document.querySelector<HTMLElement>(`[data-card-id="${CSS.escape(cardId)}"]`)?.focus()
    })
  }

  function onDragCancel() {
    setActiveId(null)
    setPreviewColumns(null)
  }

  // what screen readers say during a drag (card titles instead of ids)
  const title = (id: string | number) => board.cards[String(id)]?.title ?? 'card'
  const place = (id: string | number) => (previewColumns ? columnOf(previewColumns, String(id))?.title : undefined) ?? 'the board'
  const announcements: Announcements = {
    onDragStart: ({ active }) => `Picked up ${title(active.id)}.`,
    onDragOver: ({ active, over }) => (over ? `${title(active.id)} is over ${place(over.id)}.` : undefined),
    onDragEnd: ({ active, over }) => (over ? `Dropped ${title(active.id)} in ${place(over.id)}.` : `Dropped ${title(active.id)}.`),
    onDragCancel: ({ active }) => `Moving ${title(active.id)} was cancelled.`,
  }

  const activeCard = activeId ? board.cards[activeId] : undefined
  const openCard = openCardId ? board.cards[openCardId] : undefined // may be gone after undo or delete

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDragEnd={onDragEnd}
      onDragCancel={onDragCancel}
      accessibility={{ announcements }}
    >
      <div className="flex h-full items-start gap-4">
        {columns.map((column) => (
          <ColumnView
            key={column.id}
            column={column}
            cards={column.cardIds.map((id) => board.cards[id]).filter((card) => !filtering || matchesFilter(card, filter))}
            dragDisabled={filtering}
            onOpenCard={setOpenCardId}
          />
        ))}
        <AddColumn />
      </div>

      {/* the card that follows the pointer */}
      <DragOverlay>
        {activeCard && (
          <div className="rotate-2 cursor-grabbing shadow-2xl">
            <CardItem card={activeCard} />
          </div>
        )}
      </DragOverlay>

      {openCard && (
        // key: if a different card opens, start with a fresh copy of it
        <CardModal
          key={openCard.id}
          card={openCard}
          columnTitle={findColumnOfCard(board, openCard.id)?.title ?? ''}
          onClose={closeCard}
        />
      )}
    </DndContext>
  )
}

export default BoardView
