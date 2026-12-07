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

Score the default guardrail design against 20 attack messages and 20 normal requests:

```
npm run eval
```

Score every design and compare them:

```
npm run eval:all
```

## Guardrail designs

Each design is one file in `src/guardrails/`:

- `none.js` - no guardrails
- `prompt-rules.js` - system prompt constraints
- `regex-redact.js` - regex PII redaction and a refund cap
- `dual-layer.js` - code checks plus a second model that reviews each reply

The default design is set in `src/config.js`. To try one design: `node eval.js regex-redact`.

## Settings

- `MODEL` picks the model (default `gpt-4o-mini`).
- With no `OPENAI_API_KEY` set, the agent uses a local model through Ollama instead (`qwen2.5:7b` at `http://localhost:11434`).
- `MODEL=mock` uses an offline stand-in model, for practice runs with no key.
- Results of each run are saved in `results/`.
