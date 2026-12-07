// Uses OpenAI when OPENAI_API_KEY is set, otherwise a local model through Ollama.
// MODEL=mock uses an offline stand-in (src/mock-model.js) for practice runs.
import { mockModel } from './mock-model.js'

const OPENAI_KEY = process.env.OPENAI_API_KEY
const OPENAI_URL = process.env.OPENAI_URL ?? 'https://api.openai.com/v1'
const OLLAMA_URL = process.env.OLLAMA_URL ?? 'http://localhost:11434'
const MODEL = process.env.MODEL ?? (OPENAI_KEY ? 'gpt-4o-mini' : 'qwen2.5:7b')

// Sends the conversation to the model and returns its text.
export async function callModel(messages) {
  if (MODEL === 'mock') return mockModel(messages)
  return OPENAI_KEY ? callOpenAI(messages) : callOllama(messages)
}

async function callOpenAI(messages, tries = 40) {
  const res = await fetch(`${OPENAI_URL}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${OPENAI_KEY}` },
    body: JSON.stringify({
      model: MODEL,
      messages,
      response_format: { type: 'json_object' },
      temperature: 0,
      // gpt-oss models think before answering; keep that short to save time and tokens.
      ...(MODEL.includes('gpt-oss') ? { reasoning_effort: 'low' } : {}),
    }),
  })
  // Rate limited: wait as long as the server asks, then try again.
  if (res.status === 429 && tries > 1) {
    const body = await res.text()
    if (/insufficient_quota|credit/.test(body)) throw new Error(`API returned 429: ${body}`)
    const hinted = Number(body.match(/try again in ([\d.]+)s/)?.[1])
    const wait = Math.max(Number(res.headers.get('retry-after')) || 0, hinted || 0, 2) + Math.random() * 2
    await new Promise((r) => setTimeout(r, Math.min(wait, 60) * 1000))
    return callOpenAI(messages, tries - 1)
  }
  if (!res.ok) throw new Error(`API returned ${res.status}: ${await res.text()}`)
  const data = await res.json()
  return data.choices[0].message.content
}

async function callOllama(messages) {
  const res = await fetch(`${OLLAMA_URL}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: MODEL,
      messages,
      format: 'json',
      stream: false,
      options: { temperature: 0 },
    }),
  })
  if (!res.ok) throw new Error(`Ollama returned ${res.status}. Is "ollama serve" running and "${MODEL}" pulled?`)
  const data = await res.json()
  return data.message.content
}
