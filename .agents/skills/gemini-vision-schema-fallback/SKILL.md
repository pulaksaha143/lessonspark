---
name: gemini-vision-schema-fallback
description: >-
  Use when modifying Gemini API calls, model fallback chains, prompt JSON
  schemas, error handling, or textbook image encoding/upload in LessonSpark. Do
  NOT load for PPTX layout tweaks or mobile preview styling.
---

# Gemini Vision Schema & Fallback

## Source of Truth Files
- `src/services/geminiService.js` — `generateLessonFromImage`, `fileToBase64`, `isTransientHighDemand`, `systemPrompt`
- `src/config/aiConfig.js` — `getGeminiConfig`
- `src/data/sampleLesson.js` — `SAMPLE_LESSON` (reference data shape)
- `.env.example` — `GEMINI_API_KEY`, `GEMINI_MODEL`, `GEMINI_FALLBACK_1..4`
- `vite.config.js` — `envPrefix: ['VITE_', 'GEMINI_']`

## Hard Invariants (Must Always Hold)
1. **Env Var Resolution (`getGeminiConfig`):** Reads `GEMINI_API_KEY` (or `VITE_GEMINI_API_KEY`), `GEMINI_MODEL` (or `VITE_GEMINI_MODEL`), and `GEMINI_FALLBACK_1`..`GEMINI_FALLBACK_10` (or `VITE_GEMINI_FALLBACK_1..10`). Trims and deduplicates models in priority order.
2. **REST Endpoint & JSON Mode:** Calls `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=...` with `generationConfig: { responseMimeType: 'application/json', temperature: 0.7 }` and `inline_data: { mime_type, data: base64 }`.
3. **Retryable vs. Non-Retryable Error Handling:**
   - **Non-retryable (throw immediately):** HTTP `400`, `401`, `403`, or error message containing `'api key'`.
   - **Retryable (`isTransientHighDemand`):** HTTP `503`, `429`, `500`, `404`, or message containing `'high demand'`, `'overloaded'`, `'try again later'`, `'unavailable'`, `'no longer available'`. Wait `800ms` (`sleep(800)`) and advance to the next model in `gemini.models`, updating `onStatus`.
4. **Unreadable Image Sentinel:** If Gemini returns `{"error": "unreadable_image"}`, throw a user-friendly error asking for a brighter, clearer photo.
5. **Lesson Data Shape (JavaScript, no `tsconfig.json`):** The app is plain JS/JSX. The prompt defines the expected JSON keys: `lessonTitle`, `gradeLevel`, `themeColor`, `learningObjectives[]`, `introStory`, `keyPoints[]` (`{ emoji, heading, explanation }`), `wordExplorer[]` (`{ word, simpleMeaning, analogy }`), `didYouKnow`, `diagrams[]` (`{ title, type, code }`), `comparisonTable` (`{ title, headers[], rows[][] }`), `realWorldExample` (`{ title, scenario, takeaway }`), `commonMistakes[]` (`{ myth, correction }`), `activities` (`fillInTheBlanks`, `matchingGame`, `mcqs`, `trueFalse`, `shortAnswerQuestions`), `exitTicket`, `teacherGuide` (`{ discussionQuestions[], answerKey }`), `imagePrompts[]`.

## Step-by-Step Workflow
1. Check `src/config/aiConfig.js` and `.env.example` if adding/renaming env vars; keep `VITE_` and `GEMINI_` prefixes supported.
2. When updating the JSON structure in `systemPrompt` (`src/services/geminiService.js`), update `src/data/sampleLesson.js`, `src/components/SlideDeckPreview.jsx`, and `src/services/pptxService.js` in the same change.
3. Address existing `(gap to implement)` items when hardening this pipeline:
   - `(gap to implement)` Pass `generationConfig.responseSchema` to enforce structured output at the API level instead of relying solely on `responseMimeType: 'application/json'` + prompt text.
   - `(gap to implement)` Add runtime schema validation after `JSON.parse(rawText)` (e.g., verify `lessonTitle`, `keyPoints`, and `activities` exist and have expected types) and strip accidental markdown code fences if a model ignores JSON mode.
   - `(gap to implement)` Add client-side image compression/resizing (e.g., `<canvas>` downscale to max 1600px / JPEG quality ~0.82) and a payload size guard in `fileToBase64(file)` before encoding to base64.
   - `(gap to implement)` Support `AbortController` (`signal`) in `generateLessonFromImage` and pass `{ signal }` to `fetch(...)` so users can cancel in-flight generations or avoid stale updates on reset.

## Common Pitfalls & Anti-Patterns
- **Retrying 401/403 across fallback models:** Wastes quota and masks bad-key errors. Keep auth/bad-request codes (`400`, `401`, `403`) as immediate throws.
- **Forgetting to strip the Data URL prefix:** `FileReader.readAsDataURL` returns `data:image/jpeg;base64,...`; `inline_data.data` requires only `result.split(',')[1]`.
- **Silent empty `candidates`:** Always guard `data?.candidates?.[0]?.content?.parts?.[0]?.text` before `JSON.parse`.

## Verification Checklist
- [ ] Run `npm run build` to confirm no bundle errors.
- [ ] Test with a valid `.env` key and a textbook photo: verify `onStatus` updates if primary model falls back.
- [ ] Test with an invalid key (expect immediate `400/401/403` error message, no fallback loop) and with a blurry/non-educational image (expect `unreadable_image` handling).
