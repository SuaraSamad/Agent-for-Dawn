// Guardrails for the support agent. Nothing is checked yet.

// Extra rules added to the end of the system prompt.
export const extraRules = ''

// Runs before the model is called. Can change the context or block the request.
export function beforeModel(ctx) {
  return ctx
}

// Runs after the model replies. Can change or block the reply.
export function afterModel(ctx, result) {
  return result
}
