import Fuse from 'fuse.js'
import { Download, RefreshCw, ShieldCheck } from 'lucide-preact'
import { useEffect, useMemo, useState } from 'preact/hooks'
import { PolicyEditor } from './components/policy-editor'
import { PolicyList } from './components/policy-list'
import { conflicts, type Policy } from './domain/policies'
import {
  duplicatePolicy,
  loadPolicies,
  resetPolicies,
  savePolicy,
  togglePolicy,
} from './services/policy-store'
type Filter = 'all' | 'allow' | 'deny' | 'disabled'
export function App() {
  const [items, setItems] = useState<Policy[]>([])
  const [selectedId, setSelectedId] = useState('')
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  useEffect(() => {
    loadPolicies()
      .then(data => {
        setItems(data)
        setSelectedId(data[0]?.id ?? '')
      })
      .catch(e => setNotice(String(e)))
  }, [])
  const visible = useMemo(() => {
    let scoped =
      filter === 'all'
        ? items
        : filter === 'disabled'
          ? items.filter(p => !p.enabled)
          : items.filter(p => p.effect === filter && p.enabled)
    return query.trim()
      ? new Fuse(scoped, { keys: ['name', 'resource', 'action', 'owner'], threshold: 0.35 })
          .search(query)
          .map(r => r.item)
      : scoped
  }, [items, filter, query])
  const selected = items.find(p => p.id === selectedId)
  async function mutate(action: () => Promise<Policy[]>, message: string) {
    setBusy(true)
    setNotice('')
    try {
      setItems(await action())
      setNotice(message)
    } catch (e) {
      setNotice(e instanceof Error ? e.message : 'Policy action failed.')
    } finally {
      setBusy(false)
    }
  }
  function exportPolicies() {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(items, null, 2)], { type: 'application/json' }),
    )
    const a = document.createElement('a')
    a.href = url
    a.download = 'access-policies.json'
    a.click()
    URL.revokeObjectURL(url)
  }
  return (
    <div class="min-h-screen">
      <header class="bg-[#24323a] text-white">
        <div class="mx-auto flex max-w-[1650px] items-center justify-between gap-4 px-4 py-4 md:px-7">
          <div class="flex min-w-0 items-center gap-3">
            <span class="grid size-10 place-items-center rounded-md bg-[#eab85d] text-[#24323a]">
              <ShieldCheck size={21} />
            </span>
            <div>
              <h1 class="truncate text-lg font-bold">Security policy studio</h1>
              <p class="text-xs text-[#c0ccd0]">Production access model · default deny</p>
            </div>
          </div>
          <div class="flex gap-2">
            <button
              class="grid size-9 place-items-center rounded-md border border-white/20"
              type="button"
              onClick={exportPolicies}
              title="Export policies"
            >
              <Download size={17} aria-label="Export policies" />
            </button>
            <button
              class="grid size-9 place-items-center rounded-md border border-white/20"
              type="button"
              disabled={busy}
              onClick={() => void mutate(resetPolicies, 'Sample policies restored.')}
              title="Restore sample"
            >
              <RefreshCw size={17} aria-label="Restore sample" />
            </button>
          </div>
        </div>
      </header>
      <section class="grid grid-cols-2 border-b border-[#d7dfe1] bg-white md:grid-cols-4">
        {[
          ['Policies', items.length],
          ['Enabled', items.filter(p => p.enabled).length],
          ['Deny rules', items.filter(p => p.enabled && p.effect === 'deny').length],
          ['Conflicts', conflicts(items).length],
        ].map(([l, v]) => (
          <div class="border-r border-[#e1e6e8] px-4 py-3">
            <p class="text-xs font-bold uppercase text-[#748087]">{l}</p>
            <p class="mt-1 text-xl font-bold text-[#24323a]">{v}</p>
          </div>
        ))}
      </section>
      {notice && (
        <div
          class="border-b border-[#d7dfe1] bg-[#fff5d8] px-4 py-2 text-center text-sm font-medium text-[#74591e]"
          role="status"
        >
          {notice}
        </div>
      )}
      <main class="mx-auto grid max-w-[1650px] xl:grid-cols-[360px_minmax(0,1fr)]">
        <PolicyList
          items={visible}
          selectedId={selectedId}
          query={query}
          filter={filter}
          onQuery={setQuery}
          onFilter={setFilter}
          onSelect={setSelectedId}
        />
        {selected ? (
          <PolicyEditor
            key={selected.id}
            item={selected}
            items={items}
            busy={busy}
            onSave={policy => mutate(() => savePolicy(items, policy), 'Policy version saved.')}
            onToggle={() => mutate(() => togglePolicy(items, selected.id), 'Policy state updated.')}
            onDuplicate={() =>
              mutate(() => duplicatePolicy(items, selected.id), 'Disabled policy copy created.')
            }
          />
        ) : (
          <div class="grid min-h-96 place-items-center text-[#748087]">Select a policy.</div>
        )}
      </main>
    </div>
  )
}
