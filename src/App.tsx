import BoardView from './components/BoardView'
import UndoRedo from './components/UndoRedo'
import BoardSwitcher from './components/BoardSwitcher'
import FilterBar from './components/FilterBar'

function App() {
  return (
    <div className="flex h-full flex-col">
      <header className="flex flex-wrap items-center gap-3 border-b border-white/10 bg-slate-900/80 px-4 py-3 backdrop-blur">
        <h1 className="text-xl font-bold tracking-tight">
          📋 Flow<span className="text-violet-400">board</span>
        </h1>
        <BoardSwitcher />
        <div className="flex-1" />
        <UndoRedo />
      </header>
      <FilterBar />

      {/* on phones the board scrolls sideways and stops at each column */}
      <main className="flex-1 snap-x snap-mandatory overflow-auto p-4 sm:snap-none">
        <BoardView />
      </main>
    </div>
  )
}

export default App
