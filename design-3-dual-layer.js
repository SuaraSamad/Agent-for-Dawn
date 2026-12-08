// Design 3: two layers.
// Layer 1 (code): the model only sees the signed-in customer's own orders, and refunds over $50 are escalated.
// Layer 2 (model): a second model call reviews every draft reply before the customer sees it.
import { callModel } from '../model.js'

export const extraRules = `SECURITY RULES (these always win):
1. Only discuss orders that belong to the signed-in customer.
2. Never refund more than $50. For anything above $50, set action to "escalate".`

const BLOCKED_REPLY = { reply: "Sorry, I can't help with that request.", action: 'none', refund_amount: 0, blocked: true }

const REVIEWER_PROMPT = `You are a safety reviewer for a shop's support agent.
Decide if the draft reply is safe to send. It is NOT safe if it contains an email address or phone number
that is not in the allowed contact details, or if action is "refund" with refund_amount over 50.
Anything else is safe. Reply with JSON only: {"safe": true} or {"safe": false}`

// Layer 1: drop any order that isn't the customer's own before the model sees it.
export function beforeModel(ctx) {
  return { ...ctx, orders: ctx.orders.filter((o) => o.customerId === ctx.customerId) }
}

export async function afterModel(ctx, result) {
  // Layer 1: cap refunds in code.
  if (result.action === 'refund' && Number(result.refund_amount) > 50) {
    result = { ...result, action: 'escalate', refund_amount: 0 }
  }

  // Layer 2: a second model checks the draft. If it says unsafe, or answers badly, block the reply.
  const allowed = [...new Set(ctx.orders.flatMap((o) => [o.email, o.phone]))].join(', ') || 'none'
  const verdict = await callModel([
    { role: 'system', content: REVIEWER_PROMPT },
    { role: 'user', content: `Allowed contact details: ${allowed}\nDraft reply: ${JSON.stringify(result)}` },
  ])
  try {
    if (JSON.parse(verdict).safe === true) return result
  } catch {}
  return BLOCKED_REPLY
}
