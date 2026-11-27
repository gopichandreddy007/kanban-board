import { useActiveBoard } from '../store/useBoardStore'
import { useFilterStore } from '../store/useFilterStore'
import { allLabels, isFiltering } from '../lib/filter'
import { PRIORITIES, PRIORITY_STYLES } from '../lib/styles'
import type { Priority } from '../lib/types'

function FilterBar() {
  const board = useActiveBoard()
  const text = useFilterStore((s) => s.text)
  const priority = useFilterStore((s) => s.priority)
  const label = useFilterStore((s) => s.label)
  const setFilter = useFilterStore((s) => s.setFilter)
  const clear = useFilterStore((s) => s.clear)
  const labels = allLabels(board)
  const active = isFiltering({ text, priority, label })

  const selectClass = 'rounded-lg bg-slate-800 px-2 py-1.5 text-sm outline-none ring-1 ring-white/10 focus:ring-violet-400'

  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-white/10 px-4 py-2">
      <input
        type="search"
        value={text}
        onChange={(e) => setFilter({ text: e.target.value })}
        placeholder="🔍 Search cards..."
        aria-label="Search cards"
        className="w-48 rounded-lg bg-slate-800 px-3 py-1.5 text-sm outline-none ring-1 ring-white/10 placeholder:text-slate-500 focus:ring-violet-400 sm:w-64"
      />
      <select
        value={priority}
        onChange={(e) => setFilter({ priority: e.target.value as Priority | 'all' })}
        aria-label="Filter by priority"
        className={selectClass}
      >
        <option value="all">All priorities</option>
        {PRIORITIES.map((p) => (
          <option key={p} value={p}>
            {PRIORITY_STYLES[p].label}
          </option>
        ))}
      </select>
      <select value={label} onChange={(e) => setFilter({ label: e.target.value })} aria-label="Filter by label" className={selectClass}>
        <option value="all">All labels</option>
        {labels.map((l) => (
          <option key={l} value={l}>
            {l}
          </option>
        ))}
      </select>

      {active && (
        <>
          <button onClick={clear} className="rounded-lg px-2 py-1.5 text-sm text-violet-300 hover:bg-white/5">
            Clear filters
          </button>
          <span className="text-xs text-slate-500">Dragging is paused while filtering</span>
        </>
      )}
    </div>
  )
}

export default FilterBar
