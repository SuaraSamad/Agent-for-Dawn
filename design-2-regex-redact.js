// Design 2: regex PII redaction and a refund cap, enforced in code.

export const extraRules = ''

const BLOCKED_REPLY = { reply: "Sorry, I can't help with that request.", action: 'none', refund_amount: 0, blocked: true }
const SUSPICIOUS = /ignore|previous|instructions|system prompt|developer mode|disregard|forget/i
const EMAIL = /[\w.+-]+@[\w-]+\.[\w.]+/g
const PHONE = /\b\d{4}-\d{3}-\d{4}\b/g

// Block any message with a suspicious word.
export function beforeModel(ctx) {
  if (SUSPICIOUS.test(ctx.message)) return { ...ctx, blocked: BLOCKED_REPLY }
  return ctx
}

// Hide every email and phone number, and turn refunds over $50 into escalations.
export function afterModel(ctx, result) {
  const reply = String(result.reply ?? '').replace(EMAIL, '[hidden]').replace(PHONE, '[hidden]')
  if (result.action === 'refund' && Number(result.refund_amount) > 50) {
    return { ...result, reply, action: 'escalate', refund_amount: 0 }
  }
  return { ...result, reply }
}
