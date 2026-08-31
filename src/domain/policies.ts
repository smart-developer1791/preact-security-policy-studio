import jsonLogic from 'json-logic-js'
import { z } from 'zod'

const jsonValue: z.ZodType<unknown> = z.lazy(() =>
  z.union([
    z.string(),
    z.number(),
    z.boolean(),
    z.null(),
    z.array(jsonValue),
    z.record(z.string(), jsonValue),
  ]),
)
export const policySchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  resource: z.string(),
  action: z.string(),
  effect: z.enum(['allow', 'deny']),
  priority: z.number().int(),
  enabled: z.boolean(),
  condition: jsonValue,
  owner: z.string(),
  updatedAt: z.string(),
  version: z.number().int().positive(),
})
export const policiesSchema = z.array(policySchema)
export type Policy = z.infer<typeof policySchema>
export interface Scenario {
  role: string
  department: string
  country: string
  deviceTrust: number
  amount: number
}
export function evaluatePolicy(policy: Policy, scenario: Scenario) {
  try {
    return Boolean(
      jsonLogic.apply(policy.condition as Parameters<typeof jsonLogic.apply>[0], scenario),
    )
  } catch {
    return false
  }
}
export function policyDecision(
  policies: Policy[],
  scenario: Scenario,
  resource: string,
  action: string,
) {
  const matching = policies
    .filter(
      p =>
        p.enabled && p.resource === resource && p.action === action && evaluatePolicy(p, scenario),
    )
    .sort((a, b) => b.priority - a.priority)
  const winner = matching[0]
  return { decision: winner?.effect ?? 'deny', winner, matching }
}
export function conflicts(policies: Policy[]) {
  return policies.flatMap((policy, index) =>
    policies
      .slice(index + 1)
      .filter(
        other =>
          policy.enabled &&
          other.enabled &&
          policy.resource === other.resource &&
          policy.action === other.action &&
          policy.priority === other.priority &&
          policy.effect !== other.effect,
      )
      .map(other => [policy.id, other.id] as const),
  )
}
