import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Layers, MonitorPlay } from 'lucide-react';
import { FormattedText } from './LessonBlocks';

const BASE_W = 960;
const BASE_H = 540; // Exact 16:9 ratio

function cleanEmojiText(text = '') {
  return String(text)
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/__(.*?)__/g, '$1')
    .replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function renderBoldInline(text = '') {
  return String(text)
    .split(/(\*\*.*?\*\*)/g)
    .map((part, i) =>
      part.startsWith('**') && part.endsWith('**') ? (
        <strong key={i} className="font-extrabold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      ) : (
        <React.Fragment key={i}>{part}</React.Fragment>
      )
    );
}

function SlideFrame({ number, total, scale, bg = '#FFFDF7', theme, showMeta = true, children }) {
  return (
    <div style={{ width: `${Math.round(BASE_W * scale)}px` }} className="mx-auto">
      {showMeta && (
        <div className="flex items-center justify-between px-1 mb-1.5 text-[11px] font-bold text-slate-400">
          <span>
            Slide {number} of {total}
          </span>
          <span>16:9 Board Ratio</span>
        </div>
      )}
      <div
        className="overflow-hidden rounded-2xl shadow-md border border-slate-200/80 bg-white"
        style={{
          width: `${Math.round(BASE_W * scale)}px`,
          height: `${Math.round(BASE_H * scale)}px`,
        }}
      >
        <div
          className="relative origin-top-left flex flex-col justify-between p-8"
          style={{
            width: `${BASE_W}px`,
            height: `${BASE_H}px`,
            backgroundColor: bg,
            transform: `scale(${scale})`,
          }}
        >
          <div
            className="pointer-events-none absolute -top-12 -right-12 h-36 w-36 rounded-full opacity-40"
            style={{ backgroundColor: theme.stickyColors[0] }}
          />
          <div
            className="pointer-events-none absolute -bottom-12 -left-12 h-32 w-32 rounded-full opacity-40"
            style={{ backgroundColor: theme.stickyColors[1] }}
          />
          <div className="relative z-10 flex-1 flex flex-col overflow-hidden">{children}</div>

          {number > 1 && (
            <div
              className="absolute bottom-3.5 right-5 z-20 rounded-full px-2.5 py-0.5 text-[11px] font-bold"
              style={{
                backgroundColor: theme.stickyColors[1],
                color: theme.bannerText,
                border: `1px solid ${theme.stickyBorders[1]}`,
              }}
            >
              {number} / {total}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function SlideHeader({ title, subtitle, theme, onEditTitle, onEditSubtitle }) {
  return (
    <div className="flex items-center gap-3 mb-4 shrink-0">
      <div className="w-2.5 h-10 rounded-full shrink-0" style={{ backgroundColor: theme.badgeBg }} />
      <div>
        <h2
          contentEditable
          suppressContentEditableWarning
          onBlur={onEditTitle}
          className="text-2xl font-bold font-display leading-tight"
          style={{ color: theme.bannerText }}
        >
          {cleanEmojiText(title)}
        </h2>
        {subtitle && (
          <p
            contentEditable
            suppressContentEditableWarning
            onBlur={onEditSubtitle}
            className="text-xs text-slate-500 font-semibold"
          >
            {cleanEmojiText(subtitle)}
          </p>
        )}
      </div>
    </div>
  );
}

const LAYOUT_LABELS = {
  cover: 'Cover',
  goals: 'Goals',
  process_flow: 'Flow',
  concept_cards: 'Concepts',
  vocab_cards: 'Words',
  comparison_table: 'Compare',
  split_highlight: 'Highlight',
  fill_blanks: 'Blanks',
  quiz_mcq: 'Quiz',
  discussion: 'Discuss',
  teacher_key: 'Keys',
};

function renderSlideView(slide, slideIdx, theme, commitEdit) {
  const edit = (path) => (e) => commitEdit(slideIdx, path, e.currentTarget.textContent ?? '');

  switch (slide.layout) {
    case 'cover':
      return {
        label: 'Cover',
        bg: theme.bannerBg,
        readable: (
          <div className="space-y-2">
            <div className="text-base font-bold font-display text-slate-900">
              {cleanEmojiText(slide.title)}
            </div>
            <p className="text-sm leading-relaxed text-slate-700">
              {renderBoldInline(slide.subtitle)}
            </p>
          </div>
        ),
        node: (
          <div className="flex-1 flex items-center justify-center">
            <div
              className="relative w-full max-w-[780px] rounded-3xl bg-white p-10 text-center shadow-sm"
              style={{ border: `3.5px solid ${theme.badgeBg}` }}
            >
              <div
                contentEditable
                suppressContentEditableWarning
                onBlur={edit(['badge'])}
                className="inline-block rounded-full px-5 py-1.5 text-xs font-extrabold uppercase tracking-wider mb-4"
                style={{ backgroundColor: theme.badgeBg, color: theme.badgeText }}
              >
                {cleanEmojiText(slide.badge || "TODAY'S CLASSROOM LESSON")}
              </div>
              <h1
                contentEditable
                suppressContentEditableWarning
                onBlur={edit(['title'])}
                className="text-4xl font-bold font-display leading-tight mb-5"
                style={{ color: theme.bannerText }}
              >
                {cleanEmojiText(slide.title)}
              </h1>
              <div
                className="rounded-2xl p-5 text-[15px] leading-relaxed font-semibold text-slate-800"
                style={{
                  backgroundColor: theme.stickyColors[0],
                  border: `2px solid ${theme.stickyBorders[0]}`,
                }}
              >
                <FormattedText as="p" text={slide.subtitle} onBlur={edit(['subtitle'])} className="block" />
              </div>
            </div>
          </div>
        ),
      };

    case 'goals': {
      const goals = (slide.items || []).slice(0, 4);
      return {
        label: 'Goals',
        readable: (
          <div className="space-y-2">
            <div className="text-sm font-bold font-display text-slate-900">
              {cleanEmojiText(slide.title)}
            </div>
            <ol className="list-decimal pl-5 space-y-1.5 text-sm text-slate-700">
              {goals.map((g, i) => (
                <li key={i}>{renderBoldInline(g)}</li>
              ))}
            </ol>
          </div>
        ),
        node: (
          <>
            <SlideHeader
              title={slide.title || 'What We Will Discover Today'}
              subtitle={slide.subtitle || 'Our learning goals'}
              theme={theme}
              onEditTitle={edit(['title'])}
              onEditSubtitle={edit(['subtitle'])}
            />
            <div className="flex-1 flex flex-col justify-center gap-4">
              {goals.map((goal, i) => (
                <div
                  key={i}
                  className="flex items-center gap-4 rounded-2xl px-5 py-4"
                  style={{
                    backgroundColor: theme.stickyColors[i % theme.stickyColors.length],
                    border: `2.5px solid ${theme.stickyBorders[i % theme.stickyBorders.length]}`,
                  }}
                >
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-lg font-bold text-white font-display"
                    style={{ backgroundColor: theme.badgeBg }}
                  >
                    {i + 1}
                  </div>
                  <FormattedText
                    as="p"
                    text={goal}
                    onBlur={edit(['items', i])}
                    className="text-lg font-bold text-slate-900 leading-snug block"
                  />
                </div>
              ))}
            </div>
          </>
        ),
      };
    }

    case 'process_flow': {
      const steps = (slide.steps || []).slice(0, 5);
      return {
        label: 'Flow',
        readable: (
          <div className="space-y-2.5">
            <div className="text-sm font-bold font-display text-slate-900">
              {cleanEmojiText(slide.title)}
            </div>
            <div className="flex flex-wrap gap-2">
              {steps.map((step, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-800"
                  style={{
                    backgroundColor: theme.stickyColors[i % theme.stickyColors.length],
                    border: `1.5px solid ${theme.stickyBorders[i % theme.stickyBorders.length]}`,
                  }}
                >
                  {i + 1}. {cleanEmojiText(step)}
                </span>
              ))}
            </div>
            {slide.didYouKnow && (
              <p className="rounded-xl bg-amber-50 border border-amber-300 p-2.5 text-xs font-semibold text-amber-900">
                <strong>Did You Know?</strong> {renderBoldInline(slide.didYouKnow)}
              </p>
            )}
          </div>
        ),
        node: (
          <>
            <SlideHeader
              title={slide.title || 'How It Works'}
              subtitle={slide.subtitle || 'Step-by-step visual map'}
              theme={theme}
              onEditTitle={edit(['title'])}
              onEditSubtitle={edit(['subtitle'])}
            />
            <div className="flex-1 flex flex-col justify-center gap-6">
              <div className="flex items-center justify-between gap-2">
                {steps.map((step, idx) => (
                  <React.Fragment key={idx}>
                    <div
                      className="flex-1 rounded-2xl p-4 text-center min-h-[165px] flex flex-col items-center justify-center"
                      style={{
                        backgroundColor: theme.stickyColors[idx % theme.stickyColors.length],
                        border: `2.5px solid ${theme.stickyBorders[idx % theme.stickyBorders.length]}`,
                      }}
                    >
                      <span
                        className="mb-2 inline-flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold text-white font-display"
                        style={{ backgroundColor: theme.badgeBg }}
                      >
                        {idx + 1}
                      </span>
                      <span
                        contentEditable
                        suppressContentEditableWarning
                        onBlur={edit(['steps', idx])}
                        className="text-sm font-bold text-slate-900 font-display leading-snug"
                      >
                        {cleanEmojiText(step)}
                      </span>
                    </div>
                    {idx < steps.length - 1 && (
                      <span className="text-xl font-black shrink-0" style={{ color: theme.badgeBg }}>
                        →
                      </span>
                    )}
                  </React.Fragment>
                ))}
              </div>
              {slide.didYouKnow && (
                <div
                  className="rounded-2xl px-5 py-4 text-sm font-bold text-amber-900"
                  style={{ backgroundColor: '#FEF3C7', border: '2.5px solid #D97706' }}
                >
                  Did You Know?{' '}
                  <FormattedText
                    as="span"
                    text={slide.didYouKnow}
                    onBlur={edit(['didYouKnow'])}
                    className="font-semibold"
                  />
                </div>
              )}
            </div>
          </>
        ),
      };
    }

    case 'concept_cards': {
      const cards = (slide.cards || []).slice(0, 3);
      const gridCols =
        cards.length <= 1 ? 'grid-cols-1' : cards.length === 2 ? 'grid-cols-2' : 'grid-cols-3';
      return {
        label: 'Concepts',
        readable: (
          <div className="space-y-3">
            {cards.map((c, idx) => (
              <div key={idx} className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                <div className="text-sm font-bold font-display text-slate-900 mb-1">
                  {cleanEmojiText(c.heading)}
                </div>
                <p className="text-xs leading-relaxed text-slate-700">{renderBoldInline(c.body)}</p>
              </div>
            ))}
          </div>
        ),
        node: (
          <>
            <SlideHeader
              title={slide.title || 'Key Ideas'}
              subtitle={slide.subtitle || 'Core concepts'}
              theme={theme}
              onEditTitle={edit(['title'])}
              onEditSubtitle={edit(['subtitle'])}
            />
            <div className={`flex-1 grid gap-4 ${gridCols}`}>
              {cards.map((c, idx) => {
                const colorIdx = slideIdx * 2 + idx;
                const bg = theme.stickyColors[colorIdx % theme.stickyColors.length];
                const border = theme.stickyBorders[colorIdx % theme.stickyBorders.length];
                return (
                  <div
                    key={idx}
                    className="rounded-3xl bg-white overflow-hidden flex flex-col"
                    style={{ border: `3px solid ${border}` }}
                  >
                    <div
                      className={`px-4 py-3.5 font-bold font-display text-slate-900 ${
                        cards.length === 3 ? 'text-base' : 'text-xl'
                      }`}
                      style={{ backgroundColor: bg, borderBottom: `2.5px solid ${border}` }}
                    >
                      <span
                        contentEditable
                        suppressContentEditableWarning
                        onBlur={edit(['cards', idx, 'heading'])}
                      >
                        {cleanEmojiText(c.heading)}
                      </span>
                    </div>
                    <div className="p-5 flex-1">
                      <FormattedText
                        as="p"
                        text={c.body}
                        onBlur={edit(['cards', idx, 'body'])}
                        className={`leading-relaxed text-slate-800 block ${
                          cards.length === 3 ? 'text-sm' : 'text-base'
                        }`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        ),
      };
    }

    case 'vocab_cards': {
      const cards = (slide.cards || []).slice(0, 3);
      const gridCols =
        cards.length <= 1 ? 'grid-cols-1' : cards.length === 2 ? 'grid-cols-2' : 'grid-cols-3';
      return {
        label: 'Words',
        readable: (
          <div className="space-y-2.5">
            {cards.map((w, idx) => (
              <div key={idx} className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                <div className="text-sm font-extrabold font-display text-slate-900">
                  {cleanEmojiText(w.word)}
                </div>
                <p className="text-xs font-semibold text-slate-700 mt-0.5">
                  {renderBoldInline(w.meaning)}
                </p>
                <p className="text-[11px] italic text-slate-500 mt-1">
                  {renderBoldInline(w.analogy)}
                </p>
              </div>
            ))}
          </div>
        ),
        node: (
          <>
            <SlideHeader
              title={slide.title || 'Word Explorer'}
              subtitle={slide.subtitle || 'Key terms & comparisons'}
              theme={theme}
              onEditTitle={edit(['title'])}
              onEditSubtitle={edit(['subtitle'])}
            />
            <div className={`flex-1 grid gap-4 ${gridCols}`}>
              {cards.map((w, idx) => {
                const colorIdx = slideIdx * 2 + idx;
                const bg = theme.stickyColors[colorIdx % theme.stickyColors.length];
                const border = theme.stickyBorders[colorIdx % theme.stickyBorders.length];
                return (
                  <div
                    key={idx}
                    className="rounded-3xl p-5 flex flex-col justify-between"
                    style={{ backgroundColor: bg, border: `2.5px solid ${border}` }}
                  >
                    <div>
                      <div
                        contentEditable
                        suppressContentEditableWarning
                        onBlur={edit(['cards', idx, 'word'])}
                        className="rounded-2xl bg-white px-3 py-2.5 text-center text-lg font-extrabold font-display mb-4"
                        style={{ color: theme.bannerText, border: `2px solid ${border}` }}
                      >
                        {cleanEmojiText(w.word)}
                      </div>
                      <FormattedText
                        as="p"
                        text={w.meaning}
                        onBlur={edit(['cards', idx, 'meaning'])}
                        className="text-[15px] leading-snug text-slate-900 font-bold block"
                      />
                    </div>
                    <div
                      className="mt-4 rounded-2xl bg-white/85 p-3 text-xs italic text-slate-700 font-semibold"
                      style={{ border: `1.5px dashed ${border}` }}
                    >
                      <FormattedText as="span" text={w.analogy} onBlur={edit(['cards', idx, 'analogy'])} />
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        ),
      };
    }

    case 'comparison_table': {
      const headers = slide.headers || [];
      const rows = (slide.rows || []).slice(0, 6);
      return {
        label: 'Compare',
        readable: (
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr style={{ backgroundColor: theme.badgeBg, color: theme.badgeText }}>
                  {headers.map((h, i) => (
                    <th key={i} className="px-3 py-2 font-bold whitespace-nowrap">
                      {cleanEmojiText(h)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, rIdx) => (
                  <tr key={rIdx} className={rIdx % 2 === 1 ? 'bg-slate-50' : 'bg-white'}>
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className={`px-3 py-2 border-t border-slate-200 ${cIdx === 0 ? 'font-bold' : ''}`}
                      >
                        {cleanEmojiText(cell)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ),
        node: (
          <>
            <SlideHeader
              title={slide.title || 'Quick Comparison'}
              subtitle={slide.subtitle || 'Side-by-side breakdown'}
              theme={theme}
              onEditTitle={edit(['title'])}
              onEditSubtitle={edit(['subtitle'])}
            />
            <div
              className="flex-1 overflow-hidden rounded-2xl bg-white"
              style={{ border: `2.5px solid ${theme.cardBorder}` }}
            >
              <table className="w-full h-full text-left border-collapse text-sm">
                <thead>
                  <tr style={{ backgroundColor: theme.badgeBg, color: theme.badgeText }}>
                    {headers.map((h, i) => (
                      <th
                        key={i}
                        contentEditable
                        suppressContentEditableWarning
                        onBlur={edit(['headers', i])}
                        className="px-5 py-3.5 font-bold font-display text-base"
                      >
                        {cleanEmojiText(h)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, rIdx) => (
                    <tr key={rIdx} className={rIdx % 2 === 1 ? 'bg-sky-50/70' : 'bg-white'}>
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          contentEditable
                          suppressContentEditableWarning
                          onBlur={edit(['rows', rIdx, cIdx])}
                          className={`px-5 py-3 border-t border-slate-200 text-slate-800 ${
                            cIdx === 0 ? 'font-bold text-slate-900' : 'font-semibold'
                          }`}
                        >
                          {cleanEmojiText(cell)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ),
      };
    }

    case 'split_highlight': {
      const rightItems = (slide.rightItems || []).slice(0, 2);
      return {
        label: 'Highlight',
        readable: (
          <div className="space-y-2.5">
            <div className="rounded-xl bg-sky-50 border border-sky-200 p-3 text-xs space-y-1">
              <div className="font-bold text-slate-900">{cleanEmojiText(slide.leftTitle)}</div>
              <p className="text-slate-700 leading-relaxed">{renderBoldInline(slide.leftBody)}</p>
              {slide.leftTakeaway && (
                <p className="font-bold text-slate-900 pt-1">
                  Key Takeaway: {renderBoldInline(slide.leftTakeaway)}
                </p>
              )}
            </div>
            {rightItems.length > 0 && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 space-y-2 text-xs">
                <div className="font-bold text-rose-900">{cleanEmojiText(slide.rightTitle)}</div>
                {rightItems.map((m, idx) => (
                  <div key={idx} className="bg-white rounded-lg p-2 border border-rose-100">
                    <div className="font-bold text-rose-700">{cleanEmojiText(m.label)}</div>
                    <div className="font-semibold text-emerald-800 mt-0.5">{cleanEmojiText(m.text)}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ),
        node: (
          <>
            <SlideHeader
              title={slide.title || 'In Real Life & Watch Out'}
              subtitle={slide.subtitle || 'Applications & common traps'}
              theme={theme}
              onEditTitle={edit(['title'])}
              onEditSubtitle={edit(['subtitle'])}
            />
            <div className="flex-1 grid grid-cols-2 gap-5">
              <div
                className="rounded-3xl p-5 flex flex-col justify-between"
                style={{
                  backgroundColor: theme.stickyColors[1],
                  border: `2.5px solid ${theme.stickyBorders[1]}`,
                }}
              >
                <div>
                  <h3
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={edit(['leftTitle'])}
                    className="text-lg font-bold font-display mb-2.5"
                    style={{ color: theme.bannerText }}
                  >
                    {cleanEmojiText(slide.leftTitle || 'In Real Life')}
                  </h3>
                  <FormattedText
                    as="p"
                    text={slide.leftBody}
                    onBlur={edit(['leftBody'])}
                    className="text-[14.5px] leading-relaxed text-slate-800 font-semibold block"
                  />
                </div>
                {slide.leftTakeaway && (
                  <div className="mt-3 rounded-2xl bg-white p-3.5 text-xs font-bold text-slate-900">
                    Key Takeaway:{' '}
                    <FormattedText
                      as="span"
                      text={slide.leftTakeaway}
                      onBlur={edit(['leftTakeaway'])}
                    />
                  </div>
                )}
              </div>

              <div className="rounded-3xl p-5 bg-rose-50 border-2 border-rose-300 flex flex-col gap-3">
                <h3
                  contentEditable
                  suppressContentEditableWarning
                  onBlur={edit(['rightTitle'])}
                  className="text-lg font-bold font-display text-rose-900"
                >
                  {cleanEmojiText(slide.rightTitle || 'Watch Out: Myth vs. Reality')}
                </h3>
                {rightItems.map((m, idx) => (
                  <div key={idx} className="rounded-2xl bg-white p-3.5 border border-rose-200 text-xs leading-relaxed">
                    <div
                      contentEditable
                      suppressContentEditableWarning
                      onBlur={edit(['rightItems', idx, 'label'])}
                      className="font-bold text-rose-700"
                    >
                      {cleanEmojiText(m.label)}
                    </div>
                    <div
                      contentEditable
                      suppressContentEditableWarning
                      onBlur={edit(['rightItems', idx, 'text'])}
                      className="font-semibold text-emerald-800 mt-1"
                    >
                      {cleanEmojiText(m.text)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        ),
      };
    }

    case 'fill_blanks': {
      const wordBank = slide.wordBank || [];
      const sentences = (slide.sentences || []).slice(0, 4);
      return {
        label: 'Blanks',
        readable: (
          <div className="space-y-2.5">
            {wordBank.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {wordBank.map((w, i) => (
                  <span
                    key={i}
                    className="rounded-full bg-amber-100 border border-amber-300 px-2.5 py-0.5 text-[11px] font-bold text-slate-800"
                  >
                    {w}
                  </span>
                ))}
              </div>
            )}
            <div className="space-y-2 text-xs font-semibold text-slate-800">
              {sentences.map((s, i) => (
                <p key={i} className="rounded-lg bg-slate-50 border border-slate-200 p-2">
                  {renderBoldInline(String(s).replace(/_____/g, '________'))}
                </p>
              ))}
            </div>
          </div>
        ),
        node: (
          <>
            <SlideHeader
              title={slide.title || 'Class Challenge: Fill in the Blanks'}
              subtitle={slide.subtitle || 'Use the Word Bank'}
              theme={theme}
              onEditTitle={edit(['title'])}
              onEditSubtitle={edit(['subtitle'])}
            />
            {wordBank.length > 0 && (
              <div
                className="rounded-2xl px-5 py-3 mb-4 flex flex-wrap items-center justify-center gap-2.5"
                style={{
                  backgroundColor: theme.stickyColors[0],
                  border: `2.5px dashed ${theme.stickyBorders[0]}`,
                }}
              >
                <span className="text-sm font-extrabold text-slate-700">Word Bank:</span>
                {wordBank.map((w, idx) => (
                  <span
                    key={idx}
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={edit(['wordBank', idx])}
                    className="rounded-full bg-white px-3.5 py-1 text-sm font-bold text-slate-900 border border-slate-300"
                  >
                    {w}
                  </span>
                ))}
              </div>
            )}
            <div className="flex-1 flex flex-col justify-evenly gap-3">
              {sentences.map((s, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl bg-white px-5 py-3.5 text-base font-bold text-slate-900"
                  style={{ border: `2px solid ${theme.cardBorder}` }}
                >
                  <FormattedText
                    as="span"
                    text={String(s).replace(/_____/g, '____________')}
                    onBlur={edit(['sentences', idx])}
                  />
                </div>
              ))}
            </div>
          </>
        ),
      };
    }

    case 'quiz_mcq': {
      const questions = (slide.questions || []).slice(0, 3);
      const isThree = questions.length >= 3;
      return {
        label: 'Quiz',
        readable: (
          <div className="space-y-3">
            {questions.map((q, idx) => (
              <div key={idx} className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-1.5">
                <p className="text-xs font-bold text-slate-900">{cleanEmojiText(q.question)}</p>
                <div className="grid grid-cols-1 gap-1">
                  {(q.options || []).slice(0, 4).map((opt, oIdx) => (
                    <div
                      key={oIdx}
                      className="rounded-lg bg-white border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700"
                    >
                      {cleanEmojiText(opt)}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ),
        node: (
          <>
            <SlideHeader
              title={slide.title || 'Quick Class Quiz'}
              subtitle={slide.subtitle || 'Choose A, B, C, or D'}
              theme={theme}
              onEditTitle={edit(['title'])}
              onEditSubtitle={edit(['subtitle'])}
            />
            <div className="flex-1 flex flex-col justify-evenly gap-2.5">
              {questions.map((q, idx) => (
                <div
                  key={idx}
                  className={`rounded-2xl bg-white ${isThree ? 'p-3.5' : 'p-5'}`}
                  style={{ border: `2.5px solid ${theme.cardBorder}` }}
                >
                  <p
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={edit(['questions', idx, 'question'])}
                    className={`font-bold text-slate-900 ${isThree ? 'text-sm mb-2' : 'text-lg mb-3'}`}
                  >
                    {cleanEmojiText(q.question)}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {(q.options || []).slice(0, 4).map((opt, oIdx) => (
                      <div
                        key={oIdx}
                        contentEditable
                        suppressContentEditableWarning
                        onBlur={edit(['questions', idx, 'options', oIdx])}
                        className={`rounded-xl px-3.5 font-bold text-slate-900 ${
                          isThree ? 'py-1.5 text-xs' : 'py-2 text-sm'
                        }`}
                        style={{
                          backgroundColor:
                            theme.stickyColors[(slideIdx + idx + oIdx) % theme.stickyColors.length],
                        }}
                      >
                        {cleanEmojiText(opt)}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </>
        ),
      };
    }

    case 'discussion': {
      const prompts = (slide.prompts || []).slice(0, 3);
      return {
        label: 'Discuss',
        readable: (
          <div className="space-y-2 text-xs">
            {prompts.map((p, i) => (
              <p key={i} className="rounded-lg bg-slate-50 border border-slate-200 p-2.5 font-semibold text-slate-800">
                {renderBoldInline(p)}
              </p>
            ))}
            {slide.exitTicket && (
              <p className="rounded-lg bg-amber-50 border border-dashed border-amber-400 p-2.5 font-bold text-amber-900">
                Exit Ticket: {renderBoldInline(slide.exitTicket)}
              </p>
            )}
          </div>
        ),
        node: (
          <>
            <SlideHeader
              title={slide.title || 'Think, Pair & Share'}
              subtitle={slide.subtitle || 'Class discussion'}
              theme={theme}
              onEditTitle={edit(['title'])}
              onEditSubtitle={edit(['subtitle'])}
            />
            <div className="flex-1 flex flex-col justify-evenly gap-3">
              {prompts.map((p, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl px-5 py-4 text-base font-bold text-slate-900"
                  style={{
                    backgroundColor: theme.stickyColors[idx % theme.stickyColors.length],
                    border: `2px solid ${theme.stickyBorders[idx % theme.stickyBorders.length]}`,
                  }}
                >
                  <FormattedText as="span" text={p} onBlur={edit(['prompts', idx])} />
                </div>
              ))}
              {slide.exitTicket && (
                <div
                  className="rounded-2xl px-5 py-4 text-[15px] font-bold text-amber-900"
                  style={{ backgroundColor: '#FEF3C7', border: '2.5px dashed #D97706' }}
                >
                  Exit Ticket:{' '}
                  <FormattedText as="span" text={slide.exitTicket} onBlur={edit(['exitTicket'])} />
                </div>
              )}
            </div>
          </>
        ),
      };
    }

    case 'teacher_key':
    default:
      return {
        label: LAYOUT_LABELS[slide.layout] || 'Keys',
        readable: (
          <div className="space-y-2.5 text-xs">
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
              <div className="font-bold text-slate-900 mb-1">Discussion Prompts</div>
              <ul className="list-disc pl-4 space-y-1 text-slate-700">
                {(slide.discussionPrompts || []).map((q, i) => (
                  <li key={i}>{renderBoldInline(q)}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
              <div className="font-bold text-slate-900 mb-1">Answer Key</div>
              <p className="text-slate-700 leading-relaxed">{renderBoldInline(slide.answerKey)}</p>
            </div>
          </div>
        ),
        node: (
          <>
            <SlideHeader
              title={slide.title || 'Teacher Cheat Sheet & Answer Key'}
              subtitle={slide.subtitle || 'Skip or hide while presenting'}
              theme={theme}
              onEditTitle={edit(['title'])}
              onEditSubtitle={edit(['subtitle'])}
            />
            <div className="flex-1 grid grid-cols-2 gap-5">
              <div className="rounded-2xl bg-slate-50 border-2 border-slate-200 p-5">
                <h3 className="text-lg font-bold font-display text-slate-900 mb-3">
                  Discussion Prompts
                </h3>
                <ul className="space-y-2.5 text-sm text-slate-700 list-disc pl-5">
                  {(slide.discussionPrompts || []).map((q, i) => (
                    <li key={i}>
                      <FormattedText as="span" text={q} onBlur={edit(['discussionPrompts', i])} />
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl bg-slate-50 border-2 border-slate-200 p-5">
                <h3 className="text-lg font-bold font-display text-slate-900 mb-3">Answer Key</h3>
                <FormattedText
                  as="p"
                  text={slide.answerKey || ''}
                  onBlur={edit(['answerKey'])}
                  className="text-sm leading-relaxed text-slate-700 block"
                />
              </div>
            </div>
          </>
        ),
      };
  }
}

export default function SlideDeckPreview({ lesson, theme, onUpdateSlideField }) {
  const [scale, setScale] = useState(1);
  const [viewMode, setViewMode] = useState(() =>
    typeof window !== 'undefined' && window.innerWidth < 768 ? 'single' : 'all'
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const touchStartX = useRef(null);

  useEffect(() => {
    setActiveIndex(0);
  }, [lesson?.lessonTitle]);

  useEffect(() => {
    const updateScale = () => {
      const padding = window.innerWidth < 640 ? 24 : 40;
      const available = window.innerWidth - padding;
      setScale(Math.min(1, Math.max(0.3, available / BASE_W)));
    };
    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, []);

  if (!lesson || !Array.isArray(lesson.slides) || lesson.slides.length === 0) return null;

  const commitEdit = (slideIdx, path, value) => {
    if (onUpdateSlideField) onUpdateSlideField(slideIdx, path, value);
  };

  const renderedDeck = lesson.slides.map((s, idx) => ({
    key: `${s.layout}-${idx}`,
    ...renderSlideView(s, idx, theme, commitEdit),
  }));

  const totalSlides = renderedDeck.length;
  const safeIdx = Math.min(activeIndex, totalSlides - 1);
  const current = renderedDeck[safeIdx];

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    if (dx < -45 && safeIdx < totalSlides - 1) setActiveIndex(safeIdx + 1);
    if (dx > 45 && safeIdx > 0) setActiveIndex(safeIdx - 1);
    touchStartX.current = null;
  };

  return (
    <div className="mx-auto max-w-[1000px] py-3 px-3 sm:py-5 sm:px-5">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="text-xs font-bold text-slate-500">
          {totalSlides} slides · <span className="text-slate-400">16:9</span>
        </div>

        <div className="inline-flex rounded-xl bg-white p-0.5 border border-slate-200 shadow-2xs">
          <button
            type="button"
            onClick={() => setViewMode('single')}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors ${
              viewMode === 'single' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <MonitorPlay className="w-3 h-3" />
            Slide
          </button>
          <button
            type="button"
            onClick={() => setViewMode('all')}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors ${
              viewMode === 'all' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Layers className="w-3 h-3" />
            All
          </button>
        </div>
      </div>

      {viewMode === 'single' ? (
        <div className="space-y-3">
          <div onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
            <SlideFrame
              number={safeIdx + 1}
              total={totalSlides}
              scale={scale}
              bg={current.bg}
              theme={theme}
              showMeta={false}
            >
              {current.node}
            </SlideFrame>
          </div>

          <div className="flex items-center justify-between gap-3 max-w-[960px] mx-auto">
            <button
              type="button"
              onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
              disabled={safeIdx === 0}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 disabled:opacity-40 active:scale-[0.98]"
            >
              <ChevronLeft className="w-4 h-4" />
              Prev
            </button>

            <span className="text-xs font-bold text-slate-600">
              {safeIdx + 1} / {totalSlides} · {current.label}
            </span>

            <button
              type="button"
              onClick={() => setActiveIndex((i) => Math.min(totalSlides - 1, i + 1))}
              disabled={safeIdx === totalSlides - 1}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 disabled:opacity-40 active:scale-[0.98]"
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
            {renderedDeck.map((s, idx) => (
              <button
                key={s.key}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`shrink-0 rounded-xl px-3 py-1.5 text-[11px] font-bold border transition-all ${
                  idx === safeIdx
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {idx + 1}. {s.label}
              </button>
            ))}
          </div>

          <div className="md:hidden rounded-2xl bg-white border border-slate-200 p-4 shadow-2xs">
            <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-2">
              Slide {safeIdx + 1} Content (Easy Read)
            </div>
            {current.readable}
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-6">
          {renderedDeck.map((s, idx) => (
            <SlideFrame key={s.key} number={idx + 1} total={totalSlides} scale={scale} bg={s.bg} theme={theme}>
              {s.node}
            </SlideFrame>
          ))}
        </div>
      )}
    </div>
  );
}
