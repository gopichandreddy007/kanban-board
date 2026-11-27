import { useCallback, useState } from 'react'
import { useActiveBoard } from '../store/useBoardStore'
import { findColumnOfCard } from '../lib/board'
import ColumnView from './ColumnView'
import CardModal from './CardModal'

function BoardView() {
  const board = useActiveBoard()
  const [openCardId, setOpenCardId] = useState<string | null>(null)
  const closeCard = useCallback(() => setOpenCardId(null), [])

  // the card might have been deleted (or undone) while open
  const openCard = openCardId ? board.cards[openCardId] : undefined

  return (
    <div className="flex h-full items-start gap-4">
      {board.columns.map((column) => (
        <ColumnView
          key={column.id}
          column={column}
          cards={column.cardIds.map((id) => board.cards[id])}
          onOpenCard={setOpenCardId}
        />
      ))}

      {openCard && (
        // key: if a different card opens, start with a fresh copy of it
        <CardModal
          key={openCard.id}
          card={openCard}
          columnTitle={findColumnOfCard(board, openCard.id)?.title ?? ''}
          onClose={closeCard}
        />
      )}
    </div>
  )
}

export default BoardView
