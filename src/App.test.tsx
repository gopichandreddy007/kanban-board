import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'
import { useBoardStore, initialData } from './store/useBoardStore'
import { useFilterStore } from './store/useFilterStore'

beforeEach(() => {
  // every test starts with the demo board and no filters
  useBoardStore.setState(initialData())
  useFilterStore.getState().clear()
})

afterEach(() => {
  vi.restoreAllMocks()
})

const column = (name: string) => screen.getByRole('region', { name })
const cardTitles = (name: string) => within(column(name)).queryAllByRole('heading', { level: 3 }).map((h) => h.textContent)

describe('Flowboard', () => {
  it('shows the demo board with three columns', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: /flowboard/i })).toBeInTheDocument()
    expect(column('To Do')).toBeInTheDocument()
    expect(column('In Progress')).toBeInTheDocument()
    expect(column('Done')).toBeInTheDocument()
    expect(cardTitles('Done')).toEqual(['Set up the board'])
  })

  it('adds a card with the quick form', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(within(column('Done')).getByRole('button', { name: /add a card/i }))
    await user.type(within(column('Done')).getByLabelText('Card title'), 'Ship it{Enter}')

    expect(cardTitles('Done')).toEqual(['Set up the board', 'Ship it'])
  })

  it('edits a card in the editor and saves it', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('heading', { name: 'Set up the board' }))
    const dialog = screen.getByRole('dialog', { name: /edit card/i })
    const title = within(dialog).getByLabelText('Title')
    await user.clear(title)
    await user.type(title, 'Set up the project')
    await user.click(within(dialog).getByRole('button', { name: /high/i }))
    await user.type(within(dialog).getByLabelText('New label'), 'urgent{Enter}')
    await user.click(within(dialog).getByRole('button', { name: 'Save' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    const card = within(column('Done')).getByRole('article')
    expect(card).toHaveTextContent('Set up the project')
    expect(card).toHaveTextContent('High')
    expect(card).toHaveTextContent('urgent')
  })

  it('cancel does not save changes', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('heading', { name: 'Set up the board' }))
    await user.type(screen.getByLabelText('Title'), ' CHANGED')
    await user.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(cardTitles('Done')).toEqual(['Set up the board'])
  })

  it('deletes a card and brings it back with undo', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('heading', { name: 'Set up the board' }))
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: /delete/i }))
    expect(cardTitles('Done')).toEqual([])

    await user.click(screen.getByRole('button', { name: 'Undo' }))
    expect(cardTitles('Done')).toEqual(['Set up the board'])

    await user.click(screen.getByRole('button', { name: 'Redo' }))
    expect(cardTitles('Done')).toEqual([])
  })

  it('undoes with Ctrl+Z', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(within(column('Done')).getByRole('button', { name: /add a card/i }))
    await user.type(within(column('Done')).getByLabelText('Card title'), 'Temporary{Enter}{Escape}')
    expect(cardTitles('Done')).toContain('Temporary')

    await user.keyboard('{Control>}z{/Control}')
    expect(cardTitles('Done')).not.toContain('Temporary')
  })

  it('searches and filters cards', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByLabelText('Search cards'), 'readme')
    expect(cardTitles('In Progress')).toEqual(['Finish the project README'])
    expect(cardTitles('To Do')).toEqual([])
    expect(screen.getByText(/dragging is paused/i)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /clear filters/i }))
    await user.selectOptions(screen.getByLabelText('Filter by label'), 'personal')
    expect(cardTitles('To Do')).toEqual(['Plan the weekend trip'])
    expect(cardTitles('In Progress')).toEqual(['Read 20 pages'])
  })

  it('adds and renames a column', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: /add column/i }))
    await user.type(screen.getByLabelText('Column name'), 'Review{Enter}')
    expect(column('Review')).toBeInTheDocument()

    await user.click(within(column('Review')).getByRole('button', { name: /rename column/i }))
    await user.keyboard('QA{Enter}')
    expect(column('QA')).toBeInTheDocument()
  })

  it('creates a new board and switches between boards', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'New board' }))
    await user.type(screen.getByLabelText('New board name'), 'Work{Enter}')

    expect(screen.getByLabelText('Choose board')).toHaveDisplayValue('Work')
    expect(screen.queryAllByRole('article')).toHaveLength(0)

    await user.selectOptions(screen.getByLabelText('Choose board'), 'My first board')
    expect(screen.queryAllByRole('article').length).toBeGreaterThan(0)
  })
})
