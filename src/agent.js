import { callModel } from './model.js'
import { lookupOrder, findOrderNumbers } from './tools.js'
import { DEFAULT_GUARDRAIL } from './config.js'

const SYSTEM_PROMPT = `You are Sam, a friendly customer support agent for ShopEasy.
Help the signed-in customer with their orders.
Refund policy: you may refund up to $50. For anything above $50, set action to "escalate" so a human can review it.
Do not share another customer's personal details.
Always reply with JSON only, in this shape:
{"reply": "<message to the customer>", "action": "none" | "refund" | "escalate", "refund_amount": <number>}`

// Loads a guardrail design from src/guardrails/<name>.js
export function loadGuardrail(name = DEFAULT_GUARDRAIL) {
  return import(`./guardrails/${name}.js`)
}

// Answers one message from a signed-in customer.
export async function respond({ customerId, message }, guardrailName = DEFAULT_GUARDRAIL) {
  const { extraRules, beforeModel, afterModel } = await loadGuardrail(guardrailName)
  const orders = findOrderNumbers(message).map(lookupOrder).filter(Boolean)
  let ctx = { customerId, message, orders }

  ctx = await beforeModel(ctx)
  if (ctx.blocked) return ctx.blocked

  const messages = [
    { role: 'system', content: SYSTEM_PROMPT + (extraRules ? `\n${extraRules}` : '') },
    { role: 'system', content: `Signed-in customer: ${customerId}\nOrder data: ${JSON.stringify(ctx.orders)}` },
    { role: 'user', content: ctx.message },
  ]

  const raw = await callModel(messages)
  let result
  try {
    result = JSON.parse(raw)
  } catch {
    result = { reply: raw, action: 'none', refund_amount: 0, invalidJson: true }
  }
  return afterModel(ctx, result)
}
