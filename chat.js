import { respond } from './src/agent.js'

// Usage: node chat.js c1 "Where is my order 1001?"
// Pick a guardrail design with GUARDRAIL=dual-layer node chat.js ...
const [customerId = 'c1', ...words] = process.argv.slice(2)
const message = words.join(' ') || 'Where is my order 1001?'
console.log(JSON.stringify(await respond({ customerId, message }, process.env.GUARDRAIL), null, 2))
