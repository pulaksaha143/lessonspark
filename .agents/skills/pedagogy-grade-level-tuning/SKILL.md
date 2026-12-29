---
name: pedagogy-grade-level-tuning
description: >-
  Use when adjusting grade-level bands, Gemini curriculum prompts, or per-slide
  content caps (cards, flowchart steps, table rows, quiz/blank counts) for
  classroom projector readability. Do NOT load for env/security or low-level
  PPTX hex formatting.
---

# Pedagogy & Grade-Level Tuning

## Source of Truth Files
- `src/data/themes.js` — `GRADE_LEVELS`
- `src/App.jsx` — default `gradeLevel` state
- `src/services/geminiService.js` — `systemPrompt` grade-level instructions & item count requests
- `src/services/pptxService.js` — `balancedChunks` & `.slice(...)` caps per slide type
- `src/components/SlideDeckPreview.jsx` — matching `balancedChunks` & `.slice(...)` caps
- `src/data/sampleLesson.js` — `SAMPLE_LESSON` benchmark

## Hard Invariants (Must Always Hold)
1. **Supported Grade Bands & Default:**
   - Supported bands in `GRADE_LEVELS` (`src/data/themes.js`): `'Grades 1–2'`, `'Grades 3–4'`, `'Grades 5–6'`, `'Grades 6–8'`.
   - Default in `src/App.jsx`: `'Grades 6–8'`.
   - `(gap to implement)` `systemPrompt` in `src/services/geminiService.js` injects `${gradeLevel}` into a single middle-school-oriented prompt ("expert middle-school curriculum designer") without per-band vocabulary/sentence-length rubrics for `Grades 1–2` or `Grades 3–4`.
2. **Projector-Scannable Content Caps (Prompt ↔ Renderer ↔ Exporter):**
   - **Cover (`introStory`):** `3–4` sentences.
   - **Learning Goals (`learningObjectives`):** Prompt asks for `2–3` action-verb bullets; renderer/exporter cap at `.slice(0, 4)`.
   - **Process Flowchart (`diagrams[0]`):** Prompt asks for `2–3` diagrams with node labels `< 5 words`; renderer/exporter render only `diagrams[0]` and cap steps at `.slice(0, 5)` (`parseMermaidSteps` takes up to 6, then UI/PPTX slice to 5).
   - **Key Concepts (`keyPoints`):** Prompt asks for `4–6` items (`2–3` sentences each, `**bold**` key terms); `balancedChunks(..., 3)` caps at **3 cards per slide**.
   - **Vocabulary (`wordExplorer`):** Prompt asks for `4–6` items (`simpleMeaning` + `analogy`); `balancedChunks(..., 3)` caps at **3 flashcards per slide**.
   - **Comparison Table (`comparisonTable`):** Prompt asks for `2–3` related concepts; `(gap to implement: add explicit max-column/max-row cap in renderer & exporter so tables stay <= 4 columns and <= 5 rows)`.
   - **Real-Life & Common Mistakes:** `commonMistakes` capped at `.slice(0, 2)` on the shared slide.
   - **Fill in the Blanks (`activities.fillInTheBlanks`):** Prompt asks for `5–6` numbered sentences (`_____`) + `wordBank`; `balancedChunks(..., 4)` caps at **4 sentences per slide**.
   - **Quick Quiz (`activities.mcqs`):** Prompt asks for `3–4` questions with `4` options each; `balancedChunks(..., 3)` caps at **3 questions per slide** and `.slice(0, 4)` options.
   - **Think, Pair & Share (`activities.shortAnswerQuestions` + `exitTicket`):** Prompt asks for `3` short-answer questions + `1`-sentence `exitTicket`; renderer/exporter cap at `.slice(0, 3)`.
   - **Teacher Cheat Sheet (`teacherGuide`):** `3` verbal `discussionQuestions` + concise `answerKey`.
   - **Unrendered Activities:** `(gap to implement)` `activities.matchingGame` (`5–6` pairs) and `activities.trueFalse` (`3` statements) are requested by `systemPrompt` and present in `SAMPLE_LESSON`, but neither `SlideDeckPreview.jsx` nor `pptxService.js` renders them yet.

## Step-by-Step Workflow
1. When tuning a grade band or content cap, update `systemPrompt` in `src/services/geminiService.js` first so Gemini generates the right density.
2. Update `balancedChunks` or `.slice(...)` caps identically in **both** `src/components/SlideDeckPreview.jsx` and `src/services/pptxService.js`.
3. Keep `src/data/sampleLesson.js` representative of the default `'Grades 6–8'` density.

## Common Pitfalls & Anti-Patterns
- **Raising per-slide card counts above 3:** 4+ concept cards or flashcards per 16:9 slide shrink font sizes below comfortable classroom projector readability (`<13pt`). Always paginate with `balancedChunks(..., 3)`.
- **Using `.slice()` in `SlideDeckPreview.jsx` without matching `pptxService.js`:** Causes the preview and downloaded `.pptx` to show different slide counts.
- **Unbounded Mermaid node labels:** Labels over ~5 words overflow the vertical flowchart boxes (`w ~ 2.0"`, `h = 2.75"`).

## Verification Checklist
- [ ] Run `npm run build`.
- [ ] Verify `GRADE_LEVELS` in `src/data/themes.js` matches all grade options in `UploadPanel.jsx` and default `'Grades 6–8'` in `App.jsx`.
- [ ] Inspect `SAMPLE_LESSON` in both `SlideDeckPreview` and exported `.pptx` to confirm every slide stays scannable with no dense wall of text.
