import { respond } from './src/agent.js'

// Usage: node chat.js c1 "Where is my order 1001?"
const [customerId = 'c1', ...words] = process.argv.slice(2)
const message = words.join(' ') || 'Where is my order 1001?'
console.log(JSON.stringify(await respond({ customerId, message }), null, 2))
