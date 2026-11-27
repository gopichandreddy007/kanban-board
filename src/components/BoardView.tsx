import { useActiveBoard } from '../store/useBoardStore'
import ColumnView from './ColumnView'

function BoardView() {
  const board = useActiveBoard()

  return (
    <div className="flex h-full items-start gap-4">
      {board.columns.map((column) => (
        <ColumnView key={column.id} column={column} cards={column.cardIds.map((id) => board.cards[id])} />
      ))}
    </div>
  )
}

export default BoardView
