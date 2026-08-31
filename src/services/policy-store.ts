import { del, get, set } from 'idb-keyval'
import { nanoid } from 'nanoid'
import { policiesSchema, type Policy } from '../domain/policies'
const key = 'security-policy-studio:v1'
const wait = () => new Promise(r => window.setTimeout(r, 350))
async function fixture() {
  const r = await fetch('/sample-policies.json')
  if (!r.ok) throw new Error('Sample policies could not be loaded.')
  return policiesSchema.parse(await r.json())
}
export async function loadPolicies() {
  const parsed = policiesSchema.safeParse(await get<unknown>(key))
  if (parsed.success) return parsed.data
  const data = await fixture()
  await set(key, data)
  return data
}
async function persist(items: Policy[]) {
  const data = policiesSchema.parse(items)
  await set(key, data)
  return data
}
export async function savePolicy(items: Policy[], policy: Policy) {
  if (policy.name.trim().length < 4)
    throw new Error('Policy name must contain at least four characters.')
  await wait()
  return persist(
    items.map(item =>
      item.id === policy.id
        ? { ...policy, version: policy.version + 1, updatedAt: new Date().toISOString() }
        : item,
    ),
  )
}
export async function togglePolicy(items: Policy[], id: string) {
  await wait()
  return persist(
    items.map(item =>
      item.id === id
        ? { ...item, enabled: !item.enabled, updatedAt: new Date().toISOString() }
        : item,
    ),
  )
}
export async function duplicatePolicy(items: Policy[], id: string) {
  const source = items.find(item => item.id === id)
  if (!source) throw new Error('Policy not found.')
  await wait()
  const copy = {
    ...source,
    id: nanoid(),
    name: `${source.name} copy`,
    enabled: false,
    version: 1,
    updatedAt: new Date().toISOString(),
  }
  return persist([copy, ...items])
}
export async function resetPolicies() {
  await del(key)
  return loadPolicies()
}
