export function getGeminiConfig() {
  const apiKey = (
    import.meta.env.GEMINI_API_KEY ||
    import.meta.env.VITE_GEMINI_API_KEY ||
    ''
  ).trim();

  const primary = import.meta.env.GEMINI_MODEL || import.meta.env.VITE_GEMINI_MODEL;
  const numberedFallbacks = [];
  for (let i = 1; i <= 10; i++) {
    const val =
      import.meta.env[`GEMINI_FALLBACK_${i}`] ||
      import.meta.env[`VITE_GEMINI_FALLBACK_${i}`];
    if (val) numberedFallbacks.push(val);
  }

  const models = [primary, ...numberedFallbacks]
    .map((m) => String(m || '').trim())
    .filter(Boolean)
    .filter((model, idx, arr) => arr.indexOf(model) === idx);

  return { apiKey, models };
}
