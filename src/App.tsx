import BoardView from './components/BoardView'

function App() {
  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center justify-between border-b border-white/10 bg-slate-900/80 px-4 py-3 backdrop-blur">
        <h1 className="text-xl font-bold tracking-tight">
          📋 Flow<span className="text-violet-400">board</span>
        </h1>
      </header>

      <main className="flex-1 overflow-auto p-4">
        <BoardView />
      </main>
    </div>
  )
}

export default App
