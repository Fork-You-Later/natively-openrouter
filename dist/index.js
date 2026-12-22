// natively-openrouter — OpenRouter llm-provider plugin (PR-9).
//
// Runs inside the extension host utilityProcess, so it implements the
// `LlmProvider` capability (electron/services/extensions/types.ts):
//   init(ctx) -> complete(messages, {model, signal}) -> string -> dispose()
//
// OpenRouter exposes ${baseUrl}/chat/completions with provider-prefixed model
// names (e.g. "openai/gpt-4o-mini") passed through unchanged, and requires an
// API key: it is sent as `authorization: Bearer <key>` and its absence is a
// hard error rather than an anonymous request. The fetch goes through the
// sandboxed global fetch(), which the permission broker proxies to main under
// `network.remote` with openrouter.ai in the manifest allowlist.
// Only complete() — no streaming (one reply per call, see types.ts).

const DEFAULT_BASE_URL = 'https://openrouter.ai/api/v1';
const DEFAULT_MODEL = 'openai/gpt-4o-mini';

function readConfig(ctx) {
  const c = (ctx && ctx.config) || {};
  const baseUrl = typeof c.baseUrl === 'string' && c.baseUrl.trim() ? c.baseUrl.trim().replace(/\/+$/, '') : DEFAULT_BASE_URL;
  const apiKey = typeof c.apiKey === 'string' && c.apiKey.trim() ? c.apiKey.trim() : '';
  const models = Array.isArray(c.models) ? c.models.filter((m) => typeof m === 'string' && m.trim()) : [];
  return { baseUrl, apiKey, models };
}

export default class OpenRouter {
  constructor() {
    this.id = 'openrouter';
    this.name = 'OpenRouter';
    this.ctx = null;
    this.config = readConfig(null);
  }

  async init(ctx) {
    this.ctx = ctx;
    this.config = readConfig(ctx);
    if (!this.config.apiKey) {
      throw new Error('[openrouter] an API key is required — set config.apiKey (OpenRouter has no anonymous chat endpoint)');
    }
    ctx?.logger?.info('openrouter initialised', { baseUrl: this.config.baseUrl });
  }

  async complete(messages, opts) {
    if (this.config.models.length === 0 && !opts?.model) {
      throw new Error('[openrouter] no model configured and none supplied by the caller');
    }
    // OpenRouter routes on the provider/model slug; it is passed through verbatim.
    const model = opts?.model ?? this.config.models[0] ?? DEFAULT_MODEL;

    const url = `${this.config.baseUrl}/chat/completions`;
    const headers = { 'content-type': 'application/json' };
    if (this.config.apiKey) headers.authorization = `Bearer ${this.config.apiKey}`;

    const response = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify({ model, messages }),
      signal: opts?.signal,
    });

    if (!response.ok) {
      throw new Error(`[openrouter] ${url} responded ${response.status}`);
    }

    const payload = await response.json();
    const text = payload?.choices?.[0]?.message?.content;
    if (typeof text !== 'string') {
      throw new Error('[openrouter] response carried no choices[0].message.content');
    }
    return text;
  }

  async dispose() {
    this.ctx = null;
  }
}