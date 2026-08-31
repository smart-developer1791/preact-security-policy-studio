import { AlertTriangle, Search, ShieldCheck, ShieldX } from 'lucide-preact'
import { conflicts, type Policy } from '../domain/policies'
interface Props {
  items: Policy[]
  selectedId: string
  query: string
  filter: 'all' | 'allow' | 'deny' | 'disabled'
  onQuery: (v: string) => void
  onFilter: (v: Props['filter']) => void
  onSelect: (id: string) => void
}
export function PolicyList(p: Props) {
  const conflicted = new Set(conflicts(p.items).flat())
  return (
    <aside class="min-w-0 border-r border-[#d7dfe1] bg-white xl:h-[calc(100vh-119px)]">
      <div class="border-b border-[#d7dfe1] p-4">
        <label class="relative block">
          <span class="sr-only">Search policies</span>
          <Search class="absolute left-3 top-2.5 text-[#718087]" size={17} />
          <input
            class="h-10 w-full rounded-md border border-[#cbd4d7] bg-[#f8fafb] pl-9 pr-3 text-sm"
            placeholder="Search name, resource, owner"
            value={p.query}
            onInput={e => p.onQuery(e.currentTarget.value)}
          />
        </label>
        <div class="mt-3 flex gap-2">
          {(['all', 'allow', 'deny', 'disabled'] as const).map(f => (
            <button
              type="button"
              class={`rounded-md px-2.5 py-1.5 text-xs font-bold capitalize ${p.filter === f ? 'bg-[#24323a] text-white' : 'bg-[#eef2f3] text-[#596970]'}`}
              onClick={() => p.onFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>
      </div>
      <div class="flex gap-2 overflow-x-auto p-3 xl:block xl:h-[calc(100%-118px)] xl:overflow-y-auto">
        {p.items.map(item => (
          <button
            type="button"
            class={`w-[300px] shrink-0 rounded-md border p-3 text-left xl:mb-2 xl:w-full ${p.selectedId === item.id ? 'border-[#24817a] bg-[#edf7f5]' : 'border-transparent hover:border-[#d7dfe1]'}`}
            onClick={() => p.onSelect(item.id)}
          >
            <div class="flex items-start justify-between gap-3">
              <span class="flex min-w-0 items-center gap-2">
                {item.effect === 'allow' ? (
                  <ShieldCheck class="shrink-0 text-emerald-700" size={17} />
                ) : (
                  <ShieldX class="shrink-0 text-red-700" size={17} />
                )}
                <span class="truncate text-sm font-bold text-[#24323a]">{item.name}</span>
              </span>
              {conflicted.has(item.id) && (
                <AlertTriangle
                  class="shrink-0 text-amber-700"
                  size={16}
                  aria-label="Policy conflict"
                />
              )}
            </div>
            <p class="mt-2 text-xs text-[#718087]">
              {item.resource}:{item.action} · priority {item.priority}
            </p>
            <div class="mt-3 flex justify-between text-xs">
              <span
                class={`rounded px-2 py-1 font-bold ${item.enabled ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}
              >
                {item.enabled ? 'Enabled' : 'Disabled'}
              </span>
              <span class="text-[#718087]">
                v{item.version} · {item.owner}
              </span>
            </div>
          </button>
        ))}
      </div>
    </aside>
  )
}
