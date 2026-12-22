# Natively — OpenRouter

A remote LLM provider plugin for the Natively app, delivered through the extension host's `llm-provider` capability. It connects to [OpenRouter](https://openrouter.ai), giving Natively access to a wide catalog of hosted models behind one API key.

## What it is

- **Type:** `llm-provider`
- **Id:** `openrouter`
- **Version:** 0.1.0
- **Requires Natively:** `>=3.3.1`
- **Permissions:** `network.remote`
- **Allowed hosts:** `openrouter.ai`
- **Entrypoint:** `dist/index.js`

## Install

Settings → Plugins → **Install from folder**, select this plugin folder. Natively reads `extension.json` and registers the provider; set your OpenRouter API key and model list under the plugin's settings.

## Configuration

From the plugin manifest (`extension.json`), the config block defines:

| Key | Default | Meaning |
| --- | --- | --- |
| `baseUrl` | `"https://openrouter.ai/api/v1"` | OpenRouter API base URL |
| `apiKey` | `""` | Your OpenRouter API key |
| `models` | `["openai/gpt-4o-mini"]` | Models exposed through OpenRouter |

## Model & license

No bundled model weights — requests go to the OpenRouter endpoint. No third-party model artifact is downloaded, so no additional model license applies. You need an OpenRouter account/API key to use it.