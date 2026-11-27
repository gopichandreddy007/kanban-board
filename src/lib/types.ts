export type Priority = 'low' | 'medium' | 'high'

export type Card = {
  id: string
  title: string
  description: string
  priority: Priority
  labels: string[]
  dueDate: string | null // "YYYY-MM-DD"
  createdAt: string
}

export type Column = {
  id: string
  title: string
  cardIds: string[] // order of the cards in this column
}

export type Board = {
  id: string
  name: string
  columns: Column[]
  cards: Record<string, Card> // all cards of the board by id
}

// what you can fill in when creating or editing a card
export type CardInput = Pick<Card, 'title'> & Partial<Pick<Card, 'description' | 'priority' | 'labels' | 'dueDate'>>
