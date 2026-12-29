---
name: mobile-first-slide-preview-ux
description: >-
  Use when modifying SlideDeckPreview, responsive 16:9 slide scaling, touch
  swipe/keyboard navigation, inline contentEditable editing, or theme parity
  between web preview and PPTX export. Do NOT load for Gemini prompt/API changes.
---

# Mobile-First Slide Preview UX

## Source of Truth Files
- `src/components/SlideDeckPreview.jsx` — `BASE_W`, `BASE_H`, `SlideFrame`, `SlideHeader`, `viewMode`, `scale`, touch handlers, `deck` builder
- `src/components/LessonBlocks.jsx` — `FormattedText` (`contentEditable` wrapper)
- `src/data/themes.js` — `THEMES`
- `src/services/pptxService.js` — `SLIDE_PALETTES`, `exportLessonToPptx`
- `src/index.css` — `[contenteditable="true"]` focus/hover styles
- `src/App.jsx` — `lesson` state and `activeTheme`

## Hard Invariants (Must Always Hold)
1. **Fixed 16:9 Virtual Canvas (`960 × 540`):** `SlideFrame` renders every slide inside a fixed `BASE_W = 960`, `BASE_H = 540` container scaled via `transform: scale(${scale})` with `origin-top-left`, wrapped in an `overflow-hidden` box sized to `Math.round(BASE_W * scale)` × `Math.round(BASE_H * scale)`. Scale is clamped to `Math.min(1, Math.max(0.3, (window.innerWidth - padding) / BASE_W))` (`padding = 24` on `<640px`, `40` on `>=640px`).
2. **Mobile-First Default View:** `viewMode` initializes to `'single'` when `window.innerWidth < 768` and `'all'` on desktop. In `'single'` mode, always render:
   - Touch-swipeable `SlideFrame`
   - Prev / Counter / Next controls + horizontal pill switcher
   - The `md:hidden` `"Easy Read"` (`current.readable`) card below the slide so mobile users never have to squint at miniature scaled slides.
3. **Gesture & Keyboard Guards for Inline Editing:**
   - Horizontal touch swipes (`Math.abs(dx) > 45` in `handleTouchStart` / `handleTouchEnd`) must NOT trigger slide navigation when the user is editing a `contentEditable` element or selecting text (`window.getSelection()?.toString()`) `(gap to implement: add activeElement.isContentEditable and selection checks in handleTouchStart/handleTouchEnd)`.
   - Keyboard arrow navigation (`ArrowLeft` / `ArrowRight`) must check `e.target.isContentEditable` and `INPUT`/`TEXTAREA`/`SELECT` tags before changing `activeIndex` `(gap to implement: keyboard navigation listener is not yet implemented in SlideDeckPreview.jsx)`.
4. **Single Source of Truth (Preview ↔ Themes ↔ PPTX):**
   - Slide order, `balancedChunks` sizes, `cleanEmojiText`, `parseMermaidSteps`, and theme colors must match `src/services/pptxService.js` 1:1.
   - `(gap to implement)` `SlideDeckPreview.jsx` duplicates `balancedChunks`, `cleanEmojiText`, and `parseMermaidSteps` from `pptxService.js`, and `THEMES` (`src/data/themes.js`) is separate from `SLIDE_PALETTES` (`src/services/pptxService.js`). Extract shared helpers/tokens when refactoring.
5. **Inline Editing Persistence:**
   - `(gap to implement)` `contentEditable` elements in `SlideDeckPreview.jsx` and `FormattedText` (`LessonBlocks.jsx`) currently mutate only the DOM; edits are NOT written back to `lesson` state in `App.jsx`, so `exportLessonToPptx(lesson, themeName)` exports the unedited AI text. Any inline editing enhancement must wire `onBlur` updates back to `setLesson`.

## Step-by-Step Workflow
1. When adding or editing a slide in `SlideDeckPreview.jsx`, define **both** `node` (the `960 × 540` projector layout) and `readable` (the mobile `md:hidden` Easy Read summary).
2. Mirror the exact chunking (`balancedChunks`) and slice limits used in `src/services/pptxService.js`.
3. Test at mobile (`375px`) and desktop (`1280px`) viewports in both `Slide` (`single`) and `All` (`all`) modes.

## Common Pitfalls & Anti-Patterns
- **Using CSS `aspect-video` without fixed `BASE_W × BASE_H` transform:** Causes text wrapping and card heights to reflow unpredictably across viewports and diverge from `.pptx` proportions. Keep the `960 × 540` scaled canvas.
- **Swallowing text selection on touch devices:** Swiping to highlight text inside a `contentEditable` block will accidentally flip slides unless selection/focus is guarded.
- **Forgetting `safeIdx = Math.min(activeIndex, totalSlides - 1)`:** Switching to a shorter lesson can leave `activeIndex` out of bounds if not clamped.

## Verification Checklist
- [ ] Run `npm run build`.
- [ ] On `375px` mobile viewport: verify default mode is `Slide`, slide fits without horizontal page overflow, `Easy Read` card renders below, and pill switcher scrolls horizontally.
- [ ] On `1280px` desktop viewport: verify `All` mode stacks 16:9 slides cleanly and `Slide` mode switches slides via Prev/Next and pills.
