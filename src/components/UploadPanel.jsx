import React from 'react';
import { Sparkles, Download, Loader2, ArrowLeft, Layers } from 'lucide-react';
import { GRADE_LEVELS, THEMES } from '../data/themes';

export default function UploadPanel({
  selectedCount = 0,
  gradeLevel,
  onChangeGradeLevel,
  themeName,
  onChangeThemeName,
  maxSlides,
  onChangeMaxSlides,
  onGenerate,
  onPrint,
  onResetLesson,
  isGenerating,
  progressStep,
  hasLesson,
}) {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto max-w-6xl px-3 py-2.5 sm:px-4">
        {hasLesson ? (
          /* Ultra-clean single-row bar after generating slides */
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={onResetLesson}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-2 sm:py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 active:scale-[0.98] shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>New</span>
              </button>
              <div className="hidden sm:flex items-center gap-1.5">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-400 text-slate-900">
                  <Sparkles className="w-3.5 h-3.5" />
                </div>
                <span className="text-base font-bold tracking-tight text-slate-900 font-display">
                  LessonSpark
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* Theme color dot + compact select */}
              <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white pl-2 pr-1.5 py-1.5 sm:py-1">
                <span
                  className="h-3 w-3 rounded-full shrink-0 border border-slate-900/10"
                  style={{ backgroundColor: THEMES[themeName]?.swatch || '#3B82F6' }}
                />
                <select
                  value={themeName}
                  onChange={(e) => onChangeThemeName(e.target.value)}
                  aria-label="Slide Theme"
                  className="bg-transparent text-xs font-semibold text-slate-700 focus:outline-none max-w-[115px] sm:max-w-none"
                >
                  {Object.values(THEMES).map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={onPrint}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 sm:py-1.5 text-xs font-bold text-white shadow-xs hover:bg-slate-800 active:scale-[0.98] shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download PPT</span>
              </button>
            </div>
          </div>
        ) : (
          /* Minimal setup bar before generating */
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-400 text-slate-900 shadow-xs">
                <Sparkles className="w-4 h-4" />
              </div>
              <span className="text-base sm:text-lg font-bold tracking-tight text-slate-900 font-display">
                LessonSpark
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
              <select
                value={gradeLevel}
                onChange={(e) => onChangeGradeLevel(e.target.value)}
                aria-label="Grade Level"
                className="rounded-xl border border-slate-200 bg-white px-2.5 py-2 sm:py-1.5 text-xs font-semibold text-slate-700 focus:border-blue-500 focus:outline-none"
              >
                {GRADE_LEVELS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>

              <select
                value={themeName}
                onChange={(e) => onChangeThemeName(e.target.value)}
                aria-label="Visual Theme"
                className="rounded-xl border border-slate-200 bg-white px-2.5 py-2 sm:py-1.5 text-xs font-semibold text-slate-700 focus:border-blue-500 focus:outline-none"
              >
                {Object.values(THEMES).map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={onGenerate}
                disabled={selectedCount === 0 || isGenerating}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 sm:py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
              >
                {isGenerating ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                {isGenerating ? 'Working...' : 'Generate'}
              </button>

              <label className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-2 sm:py-1.5 text-xs font-semibold text-slate-700 focus-within:border-blue-500">
                <Layers className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                <span className="text-slate-500 whitespace-nowrap">Max Slides</span>
                <input
                  type="number"
                  min={1}
                  step={1}
                  inputMode="numeric"
                  value={maxSlides}
                  onChange={(e) => {
                    const raw = e.target.value;
                    if (raw === '') {
                      onChangeMaxSlides('');
                      return;
                    }
                    const parsed = parseInt(raw, 10);
                    if (!Number.isNaN(parsed) && parsed >= 1) {
                      onChangeMaxSlides(parsed);
                    }
                  }}
                  onBlur={() => {
                    if (!maxSlides || Number(maxSlides) < 1) {
                      onChangeMaxSlides(1);
                    }
                  }}
                  aria-label="Maximum number of slides"
                  className="w-11 bg-transparent text-center font-bold text-slate-900 focus:outline-none"
                />
              </label>
            </div>
          </div>
        )}
      </div>

      {/* Step-by-step progress bar */}
      {isGenerating && progressStep && (
        <div className="border-t border-blue-100 bg-blue-50/80 px-4 py-1.5 text-center text-xs font-medium text-blue-800">
          {progressStep}
        </div>
      )}
    </header>
  );
}
