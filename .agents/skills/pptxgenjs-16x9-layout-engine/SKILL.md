---
name: pptxgenjs-16x9-layout-engine
description: >-
  Use when modifying, debugging, or adding slide layouts, shapes, tables, fonts,
  or theme palettes in the LessonSpark PowerPoint (.pptx) exporter. Do NOT load
  for Gemini API calls, image upload/encoding, or mobile preview UI-only tweaks
  unless they affect PPTX parity.
---

# `pptxgenjs` 16:9 Layout Engine

## Source of Truth Files
- `src/services/pptxService.js` — `exportLessonToPptx`, `SLIDE_PALETTES`, `addSlideHeader`, `addDecorShapes`, `addSlideNumber`, `balancedChunks`, `parseBoldRuns`, `parseMermaidSteps`, `stripHex`, `cleanEmojiText`
- `src/data/themes.js` — `THEMES`, `getThemeByColorOrName`
- `src/data/sampleLesson.js` — canonical `SAMPLE_LESSON` shape consumed by the exporter

## Hard Invariants (Must Always Hold)
1. **Canvas Size (`LAYOUT_WIDE`):** `exportLessonToPptx` sets `pptx.layout = 'LAYOUT_WIDE'` (`13.333" × 7.5"`), NOT `LAYOUT_16x9` (`10" × 5.625"`). Every coordinate, width, and height in `src/services/pptxService.js` is authored in inches for `13.333" × 7.5"`. Never mix `10" × 5.625"` coordinates into `LAYOUT_WIDE`.
2. **Safe Content Bounds:**
   - Standard horizontal margins: `x = 0.65"` (`w = 12.03"`) or `x = 0.75"` (`w = 11.83"`).
   - Two-column splits (Real-Life/Mistakes, Teacher Cheat Sheet): left `x = 0.65", w = 5.8"`; right `x = 6.85", w = 5.8"` (`0.4"` gutter).
   - Header zone (`addSlideHeader`): accent bar at `x = 0.55", y = 0.35", w = 0.16", h = 0.68"`; title at `x = 0.85", y = 0.28", w = 11.4", h = 0.5"` (`27pt`); subtitle at `y = 0.76", h = 0.3"` (`13pt`).
   - Body content must stay within `y = 1.28"` to `y = 6.70"` so it never collides with the header or the slide-number pill (`x = 12.1", y = 6.95", w = 0.78", h = 0.34"`).
3. **Native Editable Shapes & Tables Only:** All slides (cover, learning goals, process flowchart `roundRect` + `ellipse` + `rightArrow`, key concept cards, vocabulary flashcards, `addTable` comparison table, real-life & myth-vs-reality cards, fill-in-the-blanks, MCQ quiz, think-pair-share + exit ticket, teacher cheat sheet) must be built with native `pptxgenjs` `addShape`, `addText`, and `addTable`. Never rasterize slides to images.
4. **Hex Color Formatting:** `pptxgenjs` expects 6-digit hex strings **without** `#`. `SLIDE_PALETTES` stores bare hex strings (`'2563EB'`). Always pass dynamic `#`-prefixed colors through `stripHex(color)` (e.g., `border: { pt: 1.5, color: stripHex(pal.cardBorders[1]) }`).
5. **System-Safe Fonts & Scale:** Use `FONT_HEAD = 'Trebuchet MS'` and `FONT_BODY = 'Verdana'` (not web fonts `Fredoka`/`Nunito`, which PowerPoint desktop may substitute). Follow the established scale: cover title `40pt`, slide headers `27pt`, card titles `18–23pt`, body `13.5–18pt`, quiz options `12.5–14.5pt`, slide number `10.5pt`.
6. **Balanced Pagination:** Always split variable-length arrays with `balancedChunks(items, maxPerSlide)` so decks never produce orphan 1-item slides (e.g., 5 items → `[3, 2]`).

## Step-by-Step Workflow
1. Inspect `src/services/pptxService.js` to confirm whether your change affects an existing slide builder or adds a new one.
2. Calculate bounding boxes against `13.333" × 7.5"`:
   - `x + w <= 12.68"` for content elements.
   - `y >= 1.28"` and `y + h <= 6.75"` for content below `addSlideHeader`.
3. Use `cleanEmojiText(...)` on headings/labels and `parseBoldRuns(..., fontSize, color)` for `**bold**` markdown explanations.
4. Set `autoFit: true` on text boxes that hold AI-generated copy.
5. Keep `SlideDeckPreview.jsx` in sync so the web preview and exported `.pptx` render the same sections and chunking.
6. Verify `(gap to implement)` items before extending:
   - `(gap to implement)` `SLIDE_PALETTES` in `src/services/pptxService.js` is duplicated from `THEMES` in `src/data/themes.js` instead of derived from a single source of truth.
   - `(gap to implement)` `comparisonTable` has no row-count cap/pagination (`y = 1.4 + rows * 0.88` overflows `6.8"` if >6 rows).
   - `(gap to implement)` `activities.matchingGame` and `activities.trueFalse` are in the Gemini schema and `sampleLesson.js` but have no slide builders in `pptxService.js`.

## Common Pitfalls & Anti-Patterns
- **Negative coordinates on content:** `addDecorShapes` and `s1` intentionally bleed decorative ellipses off-canvas (`x: -0.9`, `y: -0.45`). Never copy negative coordinates into content cards or text boxes.
- **Unstripped `#` in `pptxgenjs` colors:** Passing `#3B82F6` directly to `fill.color` or `border.color` breaks PowerPoint XML generation. Always use bare hex or `stripHex()`.
- **Hardcoded colors outside `SLIDE_PALETTES`:** Callout boxes (e.g., `'FEF3C7'` / `'D97706'` for Did You Know & Exit Ticket, `'FFF1F2'` / `'F43F5E'` for Myth vs. Reality) use semantic fixed colors; all primary/card accents must come from `pal` so theme switching works.
- **Overlapping cards in dynamic loops:** Always compute `cardW = (totalW - gap * (cols - 1)) / cols` or `stepY` from `chunk.length` rather than hardcoding positions.

## Verification Checklist
- [ ] Run `npm run build` to verify zero syntax/import errors.
- [ ] Load `Try Sample Slides` (`src/data/sampleLesson.js`) and click `Download PPT` for at least 2 themes (e.g., `Playful Classroom` and `Comic Book`).
- [ ] Open the generated `*-16x9.pptx` in PowerPoint, Keynote, or LibreOffice Impress and verify:
  - Slide dimensions are 16:9 (`13.333" × 7.5"`).
  - Flowchart boxes, cards, and comparison table cells are individually selectable/editable.
  - No text overflows card boundaries or overlaps the slide number pill (`bottom-right`).
