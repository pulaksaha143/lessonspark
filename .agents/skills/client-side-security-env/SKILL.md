---
name: client-side-security-env
description: >-
  Use when configuring environment variables, API key validation, error banners,
  logging, or deployment/security documentation for this zero-backend Vite app.
  Do NOT load for slide layout geometry or pedagogy tuning.
---

# Client-Side Security & Environment Handling

## Source of Truth Files
- `vite.config.js` — `envPrefix: ['VITE_', 'GEMINI_']`
- `src/config/aiConfig.js` — `getGeminiConfig()`
- `src/App.jsx` — startup `apiKey` check in `handleGenerate`, `error` banner rendering, `handleLoadSample`
- `src/services/geminiService.js` — missing-key and `400/401/403` error handling
- `.env.example` — template environment variables
- `src/components/SettingsModal.jsx` — existing modal component (currently unimported/unused in `App.jsx`)

## Hard Invariants (Must Always Hold)
1. **Zero-Backend Env Exposure:** `vite.config.js` sets `envPrefix: ['VITE_', 'GEMINI_']`. Anything prefixed with `VITE_` or `GEMINI_` is bundled into client-side JavaScript by Vite. Never put server-only secrets or admin credentials in `.env` with these prefixes.
2. **Single Env Accessor:** All Gemini env reads must go through `getGeminiConfig()` in `src/config/aiConfig.js`. Never scatter `import.meta.env.GEMINI_*` calls across components.
3. **Graceful Missing-Key Fallback:** When `apiKey` is empty, `App.jsx` must still render the full landing UI and allow `Try Sample Slides` (`handleLoadSample`) to work offline. Clicking `Generate` without a key must surface a clear inline error (`'Add GEMINI_API_KEY to your .env file to generate from a photo.'`).
4. **Strict Logging Restrictions:**
   - **NEVER** log `apiKey`, `import.meta.env`, or full Gemini request URLs (`endpoint` contains `?key=${encodeURIComponent(gemini.apiKey)}`).
   - **NEVER** log full `base64` image strings or `FileReader` data URLs to `console` or error messages.
5. **Client-Side Key Restriction Guidance (Deployment Docs):** Because `GEMINI_API_KEY` runs in the browser, deployment docs must instruct operators to restrict the key in Google Cloud / AI Studio by **HTTP referrer** (e.g., `https://your-app.example.com/*`) and **API scope** (Generative Language API only). `(gap to implement: no README or deployment doc currently exists in the repo)`.

## Step-by-Step Workflow
1. Add any new public client config variables to `.env.example` with empty placeholder values and read them in `src/config/`.
2. Ensure `.env` remains untracked by git `(gap to implement: add a .gitignore file if missing so .env is never committed)`.
3. Verify error paths in `App.jsx` and `geminiService.js` sanitize error messages before displaying them in the UI.
4. `(gap to implement)` If adding a browser-stored BYOK (Bring Your Own Key) flow, wire `src/components/SettingsModal.jsx` into `App.jsx` and `getGeminiConfig()`, storing the key only in memory or `localStorage` with clear user notice.

## Common Pitfalls & Anti-Patterns
- **Logging the `fetch(endpoint)` URL on error:** Because the Gemini API key is passed as a `?key=` query parameter, logging `endpoint` leaks the secret in browser DevTools. Log only the model name and HTTP status.
- **Blocking the entire app when `.env` is empty:** Teachers should always be able to preview `SAMPLE_LESSON` and export `.pptx` without configuring an API key.
- **Adding `GEMINI_API_KEY` without HTTP referrer restrictions in production:** Allows anyone inspecting the built JS bundle to reuse the key from another origin.

## Verification Checklist
- [ ] Grep `src/` for `console.log` / `console.error` to confirm no API keys, `endpoint` URLs, or `base64` payloads are logged.
- [ ] Test with `GEMINI_API_KEY=""`: verify `Try Sample Slides` and `Download PPT` work, and `Generate` shows a clear error banner.
- [ ] Confirm `.env.example` contains no real keys.
