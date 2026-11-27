import { addCard, createBoard } from './board'
import type { Board } from './types'

// a filled-in board so the app doesn't look empty the first time
export function demoBoard(): Board {
  let board = createBoard('My first board')
  const [todo, doing, done] = board.columns.map((c) => c.id)
  const inDays = (n: number) => {
    const d = new Date()
    d.setDate(d.getDate() + n)
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  }

  board = addCard(board, todo, {
    title: 'Drag me to "In Progress" 👉',
    description: 'Grab a card and drop it in another column. Keyboard works too: Tab to a card, Space, arrows, Space.',
    priority: 'high',
    labels: ['tutorial'],
  })
  board = addCard(board, todo, { title: 'Click a card to edit it', priority: 'medium', labels: ['tutorial'] })
  board = addCard(board, todo, { title: 'Plan the weekend trip', priority: 'low', labels: ['personal'], dueDate: inDays(3) })
  board = addCard(board, doing, {
    title: 'Finish the project README',
    description: 'Screenshots, features and how to run it.',
    priority: 'high',
    labels: ['work'],
    dueDate: inDays(0),
  })
  board = addCard(board, doing, { title: 'Read 20 pages', priority: 'low', labels: ['personal'] })
  board = addCard(board, done, { title: 'Set up the board', priority: 'medium', labels: ['work'] })
  return board
}
