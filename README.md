# 📋 Flowboard: Kanban Task Board

A Trello-style task board where you drag cards between columns, with multiple boards, labels, due dates, search and undo/redo.
Built with **React, TypeScript, Zustand, dnd-kit and Tailwind CSS**, and tested with **Vitest + React Testing Library** (53 tests).

This is **Day 7** of my daily project challenge, where I build one project every day, from simple to advanced.

🔗 **Live demo:** https://gopichandreddy007.github.io/kanban-board/

![Board](screenshots/board.jpg)

![Card editor](screenshots/editor.jpg)

## Features

### 🖱️ Drag and drop
- Drag cards inside a column or to another column
- Works with **mouse**, **touch** (press and hold) and **keyboard**:
  `Tab` to a card → `Space` to pick it up → arrow keys (`←` `→` change column) → `Space` to drop, `Esc` to cancel
- Screen readers announce what is happening ("Picked up *Fix login*", "Dropped *Fix login* in *Done*")
- One drag counts as one undo step

### 🗂️ Cards
- Quick add at the bottom of any column (`Enter` to add, `Esc` to close)
- Click a card (or press `Enter`) to edit the **title, description, priority, due date and labels**
- Due dates turn **amber today** and **red when overdue**
- Labels get a consistent color automatically

### 📚 Boards and columns
- **Multiple boards**: create, switch, rename and delete
- Add, rename (click the title) and delete columns

### 🔍 Search and filters
- Search titles, descriptions and labels
- Filter by priority and label

### ↩️ Undo / redo
- Buttons in the top bar or `Ctrl+Z` / `Ctrl+Y` (`Cmd` on Mac)
- Works for everything: adding, editing, moving, deleting cards, columns and boards

### 💾 Saved automatically
- Everything is saved in your browser (localStorage) and is there next time

## Tech Stack

| | |
|---|---|
| UI | React 19, TypeScript, Tailwind CSS v4 |
| State | **Zustand** store with the `persist` middleware, plus an undo/redo history |
| Drag and drop | **dnd-kit** (`@dnd-kit/core` + `@dnd-kit/sortable`) |
| Tests | Vitest, React Testing Library, user-event, jsdom |
| Deploy | GitHub Actions runs the tests, then publishes to GitHub Pages |

## How It Works

- All board changes are **pure functions** in `src/lib/board.ts`. They take a board and return a *new* board, so they're easy to test.
- The **Zustand store** runs those functions on the active board. Before each change it saves the old state in a `past` list, which is all undo/redo needs.
- While dragging, the board shows a **preview copy** of the columns, so cards visibly move between columns. The store is only updated once, on drop.
- dnd-kit's keyboard support only moves within one list, so a small custom handler makes `←` / `→` jump to the next column.

## Tests

```bash
npm test
```

| Test file | What it checks |
| --- | --- |
| `lib/board.test.ts` | Adding, editing, deleting and moving cards; adding, renaming and deleting columns |
| `lib/dnd.test.ts` | Where a dragged card goes: preview across columns, final drop position, next column for the keyboard |
| `lib/filter.test.ts` | Search and filters |
| `lib/dates.test.ts` | Overdue / today / soon, across months and years |
| `store/useBoardStore.test.ts` | Store actions, undo/redo, multiple boards, what gets saved |
| `App.test.tsx` | The app used like a user: add, edit, cancel, delete and undo, Ctrl+Z, search, columns, boards |

Drag gestures themselves need a real browser (jsdom has no layout), so they were checked by hand in Chrome with mouse and keyboard. The logic behind them is covered by `dnd.test.ts`.

## Project Structure

```
src/
├── lib/                       # plain TypeScript, no React
│   ├── board.ts               # board changes (pure functions)
│   ├── dnd.ts                 # drag-and-drop helpers
│   ├── filter.ts              # search and filters
│   ├── dates.ts               # due date helpers
│   ├── styles.ts              # priority / label colors
│   ├── demo.ts                # the example board for first visits
│   └── types.ts
├── store/
│   ├── useBoardStore.ts       # Zustand store: boards, undo/redo, saving
│   └── useFilterStore.ts      # search and filter state
├── components/
│   ├── BoardView.tsx          # DndContext, drag handling
│   ├── ColumnView.tsx
│   ├── SortableCard.tsx
│   ├── CardItem.tsx
│   ├── CardModal.tsx          # card editor
│   ├── AddCardForm.tsx
│   ├── AddColumn.tsx
│   ├── BoardSwitcher.tsx
│   ├── FilterBar.tsx
│   ├── InlineEdit.tsx
│   └── UndoRedo.tsx
└── App.tsx
```

## Run Locally

```bash
git clone https://github.com/gopichandreddy007/kanban-board.git
cd kanban-board
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm test` | Run all tests once |
| `npm run build` | Type-check and build into `dist/` |
| `npm run lint` | Check the code with oxlint |

## What I Learned

- Global state with **Zustand**: small stores, selectors, and saving with `persist` (only the boards, not the history)
- Building **undo/redo** by keeping snapshots of immutable state
- **Drag and drop with dnd-kit** across several lists, with a preview while dragging and one save on drop
- Making drag and drop **accessible**: keyboard dragging, custom screen reader announcements, and keeping focus on the moved card
- Separate mouse and touch sensors, so phones can still scroll the board
- Keeping logic in pure functions so most of the app can be tested without a browser

## Future Ideas

- Drag columns to reorder them
- Checklists inside cards
- Export / import boards as JSON
- Dark / light theme switch
