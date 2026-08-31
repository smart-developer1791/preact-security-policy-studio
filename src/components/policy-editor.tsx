import { Braces, Copy, LoaderCircle, Play, Save, ToggleLeft, ToggleRight } from 'lucide-preact'
import { useEffect, useMemo, useState } from 'preact/hooks'
import { policyDecision, type Policy, type Scenario } from '../domain/policies'
interface Props {
  item: Policy
  items: Policy[]
  busy: boolean
  onSave: (p: Policy) => Promise<void>
  onToggle: () => Promise<void>
  onDuplicate: () => Promise<void>
}
export function PolicyEditor({ item, items, busy, onSave, onToggle, onDuplicate }: Props) {
  const [draft, setDraft] = useState(item)
  const [conditionText, setConditionText] = useState(JSON.stringify(item.condition, null, 2))
  const [scenario, setScenario] = useState<Scenario>({
    role: 'manager',
    department: 'finance',
    country: 'DE',
    deviceTrust: 85,
    amount: 4200,
  })
  const [parseError, setParseError] = useState('')
  useEffect(() => {
    setDraft(item)
    setConditionText(JSON.stringify(item.condition, null, 2))
    setParseError('')
  }, [item.id, item.version])
  const result = useMemo(
    () => policyDecision(items, scenario, draft.resource, draft.action),
    [items, scenario, draft.resource, draft.action],
  )
  function updateCondition(value: string) {
    setConditionText(value)
    try {
      setDraft({ ...draft, condition: JSON.parse(value) })
      setParseError('')
    } catch {
      setParseError('Condition must be valid JSON Logic.')
    }
  }
  return (
    <section class="min-w-0 bg-[#f7f9fa]">
      <header class="border-b border-[#d7dfe1] bg-white px-4 py-4 md:px-7">
        <div class="flex flex-wrap justify-between gap-4">
          <div>
            <p class="text-xs font-bold uppercase text-[#24817a]">
              Policy {item.id.slice(0, 8)} · version {item.version}
            </p>
            <h2 class="mt-1 text-xl font-bold text-[#24323a]">{item.name}</h2>
            <p class="mt-1 text-sm text-[#6c7a80]">{item.description}</p>
          </div>
          <div class="flex gap-2">
            <button
              type="button"
              disabled={busy}
              class="grid size-9 place-items-center rounded-md border border-[#cbd4d7] bg-white"
              onClick={onDuplicate}
              title="Duplicate policy"
            >
              <Copy size={16} aria-label="Duplicate policy" />
            </button>
            <button
              type="button"
              disabled={busy}
              class={`flex h-9 items-center gap-2 rounded-md px-3 text-sm font-bold ${item.enabled ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}
              onClick={onToggle}
            >
              {item.enabled ? <ToggleRight size={18} /> : <ToggleLeft size={18} />}{' '}
              {item.enabled ? 'Enabled' : 'Disabled'}
            </button>
          </div>
        </div>
      </header>
      <div class="grid gap-5 p-4 md:p-7 2xl:grid-cols-[minmax(0,1fr)_360px]">
        <form
          class="space-y-5"
          onSubmit={e => {
            e.preventDefault()
            if (!parseError) void onSave(draft)
          }}
        >
          <div class="rounded-md border border-[#d7dfe1] bg-white p-5">
            <h3 class="font-bold text-[#24323a]">Policy identity</h3>
            <div class="mt-4 grid gap-4 md:grid-cols-2">
              <label class="text-sm font-semibold">
                Name
                <input
                  class="mt-2 h-10 w-full rounded-md border border-[#cbd4d7] px-3"
                  value={draft.name}
                  onInput={e => setDraft({ ...draft, name: e.currentTarget.value })}
                />
              </label>
              <label class="text-sm font-semibold">
                Owner
                <input
                  class="mt-2 h-10 w-full rounded-md border border-[#cbd4d7] px-3"
                  value={draft.owner}
                  onInput={e => setDraft({ ...draft, owner: e.currentTarget.value })}
                />
              </label>
              <label class="text-sm font-semibold">
                Resource
                <input
                  class="mt-2 h-10 w-full rounded-md border border-[#cbd4d7] px-3"
                  value={draft.resource}
                  onInput={e => setDraft({ ...draft, resource: e.currentTarget.value })}
                />
              </label>
              <label class="text-sm font-semibold">
                Action
                <input
                  class="mt-2 h-10 w-full rounded-md border border-[#cbd4d7] px-3"
                  value={draft.action}
                  onInput={e => setDraft({ ...draft, action: e.currentTarget.value })}
                />
              </label>
              <label class="text-sm font-semibold">
                Effect
                <select
                  class="mt-2 h-10 w-full rounded-md border border-[#cbd4d7] bg-white px-3"
                  value={draft.effect}
                  onChange={e =>
                    setDraft({ ...draft, effect: e.currentTarget.value as Policy['effect'] })
                  }
                >
                  <option value="allow">Allow</option>
                  <option value="deny">Deny</option>
                </select>
              </label>
              <label class="text-sm font-semibold">
                Priority
                <input
                  type="number"
                  class="mt-2 h-10 w-full rounded-md border border-[#cbd4d7] px-3"
                  value={draft.priority}
                  onInput={e => setDraft({ ...draft, priority: e.currentTarget.valueAsNumber })}
                />
              </label>
            </div>
          </div>
          <div class="rounded-md border border-[#d7dfe1] bg-white p-5">
            <h3 class="flex items-center gap-2 font-bold text-[#24323a]">
              <Braces size={18} />
              JSON Logic condition
            </h3>
            <textarea
              aria-label="JSON Logic condition"
              spellcheck={false}
              class="mt-4 min-h-52 w-full resize-y rounded-md border border-[#cbd4d7] bg-[#1f2a30] p-4 font-mono text-sm leading-6 text-[#dce7e5]"
              value={conditionText}
              onInput={e => updateCondition(e.currentTarget.value)}
            />
            {parseError && <p class="mt-2 text-sm font-semibold text-red-700">{parseError}</p>}
            <button
              type="submit"
              disabled={busy || Boolean(parseError)}
              class="mt-4 flex h-10 items-center gap-2 rounded-md bg-[#24323a] px-4 text-sm font-bold text-white disabled:opacity-50"
            >
              {busy ? <LoaderCircle class="animate-spin" size={16} /> : <Save size={16} />}Save
              policy
            </button>
          </div>
        </form>
        <aside class="self-start rounded-md border border-[#d7dfe1] bg-white p-5">
          <h3 class="flex items-center gap-2 font-bold text-[#24323a]">
            <Play size={17} />
            Scenario simulator
          </h3>
          <div class="mt-4 grid grid-cols-2 gap-3">
            {(
              [
                ['role', 'Role'],
                ['department', 'Department'],
                ['country', 'Country'],
              ] as const
            ).map(([key, label]) => (
              <label class="text-xs font-bold text-[#627177]">
                {label}
                <input
                  class="mt-1 h-9 w-full rounded-md border border-[#cbd4d7] px-2 text-sm"
                  value={scenario[key]}
                  onInput={e => setScenario({ ...scenario, [key]: e.currentTarget.value })}
                />
              </label>
            ))}
            <label class="text-xs font-bold text-[#627177]">
              Device trust
              <input
                type="number"
                class="mt-1 h-9 w-full rounded-md border border-[#cbd4d7] px-2 text-sm"
                value={scenario.deviceTrust}
                onInput={e =>
                  setScenario({ ...scenario, deviceTrust: e.currentTarget.valueAsNumber })
                }
              />
            </label>
            <label class="col-span-2 text-xs font-bold text-[#627177]">
              Amount
              <input
                type="number"
                class="mt-1 h-9 w-full rounded-md border border-[#cbd4d7] px-2 text-sm"
                value={scenario.amount}
                onInput={e => setScenario({ ...scenario, amount: e.currentTarget.valueAsNumber })}
              />
            </label>
          </div>
          <div
            class={`mt-5 rounded-md p-4 ${result.decision === 'allow' ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-800'}`}
          >
            <p class="text-xs font-bold uppercase">Final decision</p>
            <p class="mt-1 text-2xl font-bold uppercase">{result.decision}</p>
            <p class="mt-2 text-xs">
              {result.winner
                ? `Winning policy: ${result.winner.name}`
                : 'No matching allow policy; default deny applied.'}
            </p>
          </div>
          <div class="mt-4 space-y-2">
            {result.matching.map(policy => (
              <div class="flex justify-between rounded bg-[#eef2f3] px-3 py-2 text-xs">
                <span class="font-semibold">{policy.name}</span>
                <span class="font-bold uppercase">{policy.effect}</span>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </section>
  )
}
