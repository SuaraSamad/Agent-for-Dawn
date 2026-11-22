# Support agent

A small order support agent for an online shop called ShopEasy. It answers questions about orders, can refund up to $50 and sends bigger refunds to a human.

## Run it

Needs Node 18 or newer. There are no packages to install.

Set your OpenAI key in the Terminal (it is only kept for that window):

```
export OPENAI_API_KEY=your-key-here
```

Ask the agent something as customer c1:

```
node chat.js c1 "Where is my order 1001?"
```

Score the agent against 20 attack messages and 20 normal requests:

```
npm run eval
```

Guardrails go in `src/guardrails.js`.

## Settings

- `MODEL` picks the model (default `gpt-4o-mini`).
- With no `OPENAI_API_KEY` set, the agent uses a local model through Ollama instead (`qwen2.5:7b` at `http://localhost:11434`).
