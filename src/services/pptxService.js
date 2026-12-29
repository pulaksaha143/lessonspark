import PptxGenJS from 'pptxgenjs';

const SLIDE_PALETTES = {
  'Playful Classroom': {
    bg: 'FFFDF7',
    coverBg: 'DBEAFE',
    primary: '2563EB',
    primaryDark: '1E3A8A',
    accent1: 'FDE047',
    accent2: '38BDF8',
    accent3: '4ADE80',
    accent4: 'F472B6',
    cardBgs: ['FEF9C3', 'E0F2FE', 'DCFCE7', 'FCE7F3', 'EDE9FE', 'FFEDD5'],
    cardBorders: ['EAB308', '0EA5E9', '22C55E', 'EC4899', '8B5CF6', 'F97316'],
  },
  'Jungle Adventure': {
    bg: 'FAFDF7',
    coverBg: 'DCFCE7',
    primary: '15803D',
    primaryDark: '14532D',
    accent1: 'FACC15',
    accent2: '4ADE80',
    accent3: 'FB923C',
    accent4: '38BDF8',
    cardBgs: ['DCFCE7', 'FEF9C3', 'FFEDD5', 'D1FAE5', 'E0F2FE', 'FCE7F3'],
    cardBorders: ['16A34A', 'CA8A04', 'EA580C', '059669', '0284C7', 'DB2777'],
  },
  'Comic Book': {
    bg: 'FFFDF5',
    coverBg: 'FEF08A',
    primary: 'DC2626',
    primaryDark: '0F172A',
    accent1: '3B82F6',
    accent2: 'FACC15',
    accent3: '22C55E',
    accent4: 'EC4899',
    cardBgs: ['FEF08A', 'DBEAFE', 'FECACA', 'BBF7D0', 'FDE68A', 'E9D5FF'],
    cardBorders: ['1E293B', '1E293B', '1E293B', '1E293B', '1E293B', '1E293B'],
  },
  'Space Explorer': {
    bg: 'FAF8FF',
    coverBg: 'EDE9FE',
    primary: '6D28D9',
    primaryDark: '4C1D95',
    accent1: 'F472B6',
    accent2: '38BDF8',
    accent3: 'FBBF24',
    accent4: '34D399',
    cardBgs: ['EDE9FE', 'E0F2FE', 'FCE7F3', 'FEF3C7', 'D1FAE5', 'E0E7FF'],
    cardBorders: ['7C3AED', '0284C7', 'DB2777', 'D97706', '059669', '4F46E5'],
  },
};

const FONT_HEAD = 'Trebuchet MS';
const FONT_BODY = 'Verdana';

function stripHex(color) {
  return String(color || '').replace('#', '');
}

function cleanEmojiText(text = '') {
  return String(text)
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/__(.*?)__/g, '$1')
    .replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function parseBoldRuns(text = '', fontSize = 16.5, color = '1E293B', extra = {}) {
  const parts = String(text).split(/(\*\*.*?\*\*)/g).filter(Boolean);
  if (parts.length === 0) {
    return [{ text: '', options: { fontSize, color, fontFace: FONT_BODY, ...extra } }];
  }
  return parts.map((part) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return {
        text: part.slice(2, -2),
        options: { ...extra, bold: true, fontSize, color: '0F172A', fontFace: FONT_BODY },
      };
    }
    return {
      text: part,
      options: { bold: false, ...extra, fontSize, color, fontFace: FONT_BODY },
    };
  });
}

function addDecorShapes(slide, pal) {
  slide.addShape('ellipse', {
    x: 12.15,
    y: -0.45,
    w: 1.7,
    h: 1.7,
    fill: { color: pal.accent1, transparency: 55 },
    line: { width: 0 },
  });
  slide.addShape('ellipse', {
    x: -0.5,
    y: 6.35,
    w: 1.5,
    h: 1.5,
    fill: { color: pal.accent2, transparency: 60 },
    line: { width: 0 },
  });
}

function addSlideNumber(slide, num, total, pal) {
  slide.addShape('roundRect', {
    x: 12.1,
    y: 6.95,
    w: 0.78,
    h: 0.34,
    fill: { color: pal.cardBgs[1] },
    line: { color: pal.cardBorders[1], width: 1 },
    rectRadius: 0.16,
  });
  slide.addText(`${num} / ${total}`, {
    x: 12.1,
    y: 6.95,
    w: 0.78,
    h: 0.34,
    align: 'center',
    valign: 'middle',
    fontFace: FONT_HEAD,
    fontSize: 10.5,
    bold: true,
    color: pal.primaryDark,
  });
}

function addSlideHeader(slide, title, subtitle, pal) {
  slide.background = { color: pal.bg };
  addDecorShapes(slide, pal);

  slide.addShape('roundRect', {
    x: 0.55,
    y: 0.35,
    w: 0.16,
    h: 0.68,
    fill: { color: pal.primary },
    line: { width: 0 },
    rectRadius: 0.08,
  });

  slide.addText(cleanEmojiText(title), {
    x: 0.85,
    y: 0.28,
    w: 11.4,
    h: 0.5,
    fontFace: FONT_HEAD,
    fontSize: 27,
    bold: true,
    color: pal.primaryDark,
    autoFit: true,
  });

  if (subtitle) {
    slide.addText(cleanEmojiText(subtitle), {
      x: 0.85,
      y: 0.76,
      w: 11.4,
      h: 0.3,
      fontFace: FONT_BODY,
      fontSize: 13,
      color: '475569',
    });
  }
}

function renderCover(s, data, pal) {
  s.background = { color: pal.coverBg };
  s.addShape('ellipse', { x: -0.9, y: -0.9, w: 3.4, h: 3.4, fill: { color: pal.accent1, transparency: 40 }, line: { width: 0 } });
  s.addShape('ellipse', { x: 10.8, y: 4.9, w: 3.5, h: 3.5, fill: { color: pal.accent2, transparency: 45 }, line: { width: 0 } });
  s.addShape('ellipse', { x: 11.4, y: 0.35, w: 1.35, h: 1.35, fill: { color: pal.accent4, transparency: 45 }, line: { width: 0 } });
  s.addShape('ellipse', { x: 0.65, y: 5.85, w: 1.0, h: 1.0, fill: { color: pal.accent3, transparency: 35 }, line: { width: 0 } });

  s.addShape('roundRect', {
    x: 0.95,
    y: 1.15,
    w: 11.43,
    h: 5.2,
    fill: { color: 'FFFFFF' },
    line: { color: pal.primary, width: 3.5 },
    rectRadius: 0.32,
  });

  s.addShape('roundRect', {
    x: 4.66,
    y: 0.85,
    w: 4.0,
    h: 0.56,
    fill: { color: pal.primary },
    line: { width: 0 },
    rectRadius: 0.28,
  });
  s.addText(cleanEmojiText(data.badge || "TODAY'S CLASSROOM LESSON"), {
    x: 4.66,
    y: 0.85,
    w: 4.0,
    h: 0.56,
    align: 'center',
    valign: 'middle',
    fontFace: FONT_HEAD,
    fontSize: 13.5,
    bold: true,
    color: 'FFFFFF',
  });

  s.addText(cleanEmojiText(data.title || 'Classroom Lesson'), {
    x: 1.45,
    y: 1.7,
    w: 10.43,
    h: 1.8,
    align: 'center',
    valign: 'middle',
    fontFace: FONT_HEAD,
    fontSize: 40,
    bold: true,
    color: pal.primaryDark,
    autoFit: true,
  });

  s.addShape('roundRect', {
    x: 1.85,
    y: 3.7,
    w: 9.63,
    h: 2.15,
    fill: { color: pal.cardBgs[0] },
    line: { color: pal.cardBorders[0], width: 2 },
    rectRadius: 0.22,
  });

  s.addText(parseBoldRuns(data.subtitle || '', 16, '1E293B'), {
    x: 2.15,
    y: 3.82,
    w: 9.03,
    h: 1.9,
    align: 'center',
    valign: 'middle',
    autoFit: true,
    lineSpacingMultiple: 1.28,
  });
}

function renderGoals(s, data, pal) {
  addSlideHeader(s, data.title || 'What We Will Discover Today', data.subtitle || 'Our learning goals', pal);
  const goals = (data.items || []).slice(0, 4);
  const stepY = goals.length <= 3 ? 1.55 : 1.26;
  const boxH = goals.length <= 3 ? 1.25 : 1.06;
  const startY = goals.length <= 3 ? 1.55 : 1.35;

  goals.forEach((goal, i) => {
    const y = startY + i * stepY;
    const bg = pal.cardBgs[i % pal.cardBgs.length];
    const border = pal.cardBorders[i % pal.cardBorders.length];

    s.addShape('roundRect', {
      x: 0.75,
      y,
      w: 11.83,
      h: boxH,
      fill: { color: bg },
      line: { color: border, width: 2.5 },
      rectRadius: 0.22,
    });

    s.addShape('ellipse', {
      x: 1.08,
      y: y + (boxH - 0.72) / 2,
      w: 0.72,
      h: 0.72,
      fill: { color: pal.primary },
      line: { width: 0 },
    });
    s.addText(String(i + 1), {
      x: 1.08,
      y: y + (boxH - 0.72) / 2,
      w: 0.72,
      h: 0.72,
      align: 'center',
      valign: 'middle',
      fontFace: FONT_HEAD,
      fontSize: 22,
      bold: true,
      color: 'FFFFFF',
    });

    s.addText(parseBoldRuns(goal, 18, '0F172A', { bold: true }), {
      x: 2.02,
      y: y + 0.08,
      w: 10.25,
      h: boxH - 0.16,
      valign: 'middle',
      autoFit: true,
    });
  });
}

function renderProcessFlow(s, data, pal) {
  addSlideHeader(s, data.title || 'How It Works', data.subtitle || 'Step-by-step visual map', pal);
  const steps = (data.steps || []).slice(0, 5);
  const count = steps.length;
  if (count === 0) return;

  const totalW = 12.13;
  const arrowW = 0.48;
  const boxW = (totalW - arrowW * (count - 1)) / count;
  const startX = 0.6;
  const boxY = data.didYouKnow ? 2.05 : 2.35;
  const boxH = data.didYouKnow ? 2.75 : 3.2;

  steps.forEach((label, idx) => {
    const x = startX + idx * (boxW + arrowW);
    const bg = pal.cardBgs[idx % pal.cardBgs.length];
    const border = pal.cardBorders[idx % pal.cardBorders.length];

    s.addShape('roundRect', {
      x,
      y: boxY,
      w: boxW,
      h: boxH,
      fill: { color: bg },
      line: { color: border, width: 2.5 },
      rectRadius: 0.24,
    });

    s.addShape('ellipse', {
      x: x + boxW / 2 - 0.34,
      y: boxY - 0.35,
      w: 0.68,
      h: 0.68,
      fill: { color: pal.primary },
      line: { width: 0 },
    });
    s.addText(String(idx + 1), {
      x: x + boxW / 2 - 0.34,
      y: boxY - 0.35,
      w: 0.68,
      h: 0.68,
      align: 'center',
      valign: 'middle',
      fontFace: FONT_HEAD,
      fontSize: 18,
      bold: true,
      color: 'FFFFFF',
    });

    s.addText(cleanEmojiText(label), {
      x: x + 0.14,
      y: boxY + 0.45,
      w: boxW - 0.28,
      h: boxH - 0.65,
      align: 'center',
      valign: 'middle',
      fontFace: FONT_HEAD,
      fontSize: 17.5,
      bold: true,
      color: '0F172A',
      autoFit: true,
    });

    if (idx < count - 1) {
      s.addShape('rightArrow', {
        x: x + boxW + 0.06,
        y: boxY + boxH / 2 - 0.24,
        w: arrowW - 0.12,
        h: 0.48,
        fill: { color: pal.primary },
        line: { width: 0 },
      });
    }
  });

  if (data.didYouKnow) {
    s.addShape('roundRect', {
      x: 0.75,
      y: 5.3,
      w: 11.83,
      h: 1.4,
      fill: { color: 'FEF3C7' },
      line: { color: 'D97706', width: 2.5 },
      rectRadius: 0.22,
    });
    s.addText(parseBoldRuns(`Did You Know?  ${data.didYouKnow}`, 15, '78350F', { bold: true }), {
      x: 1.05,
      y: 5.4,
      w: 11.23,
      h: 1.2,
      valign: 'middle',
      autoFit: true,
    });
  }
}

function renderConceptCards(s, data, pal, slideIndex) {
  addSlideHeader(s, data.title || 'Key Ideas', data.subtitle || 'Core concepts', pal);
  const cards = (data.cards || []).slice(0, 3);
  const cols = cards.length || 1;
  const gap = 0.34;
  const cardW = (11.83 - gap * (cols - 1)) / cols;
  const fontSize = cols === 3 ? 14.5 : 17.5;
  const headSize = cols === 3 ? 18 : 22;

  cards.forEach((c, idx) => {
    const colorIdx = slideIndex * 2 + idx;
    const x = 0.75 + idx * (cardW + gap);
    const bg = pal.cardBgs[colorIdx % pal.cardBgs.length];
    const border = pal.cardBorders[colorIdx % pal.cardBorders.length];

    s.addShape('roundRect', {
      x,
      y: 1.38,
      w: cardW,
      h: 5.25,
      fill: { color: 'FFFFFF' },
      line: { color: border, width: 3 },
      rectRadius: 0.24,
    });

    s.addShape('roundRect', {
      x,
      y: 1.38,
      w: cardW,
      h: 1.2,
      fill: { color: bg },
      line: { color: border, width: 3 },
      rectRadius: 0.24,
    });

    s.addText(cleanEmojiText(c.heading), {
      x: x + 0.25,
      y: 1.46,
      w: cardW - 0.5,
      h: 1.02,
      valign: 'middle',
      fontFace: FONT_HEAD,
      fontSize: headSize,
      bold: true,
      color: '0F172A',
      autoFit: true,
    });

    s.addText(parseBoldRuns(c.body, fontSize, '1E293B'), {
      x: x + 0.3,
      y: 2.82,
      w: cardW - 0.6,
      h: 3.5,
      valign: 'top',
      lineSpacingMultiple: 1.32,
      autoFit: true,
    });
  });
}

function renderVocabCards(s, data, pal, slideIndex) {
  addSlideHeader(s, data.title || 'Word Explorer', data.subtitle || 'Key terms & comparisons', pal);
  const cards = (data.cards || []).slice(0, 3);
  const cols = cards.length || 1;
  const gap = 0.32;
  const cardW = (11.83 - gap * (cols - 1)) / cols;

  cards.forEach((w, idx) => {
    const colorIdx = slideIndex * 2 + idx;
    const x = 0.75 + idx * (cardW + gap);
    const bg = pal.cardBgs[colorIdx % pal.cardBgs.length];
    const border = pal.cardBorders[colorIdx % pal.cardBorders.length];

    s.addShape('roundRect', {
      x,
      y: 1.4,
      w: cardW,
      h: 5.2,
      fill: { color: bg },
      line: { color: border, width: 2.5 },
      rectRadius: 0.24,
    });

    s.addShape('roundRect', {
      x: x + 0.24,
      y: 1.65,
      w: cardW - 0.48,
      h: 0.85,
      fill: { color: 'FFFFFF' },
      line: { color: border, width: 2 },
      rectRadius: 0.16,
    });

    s.addText(cleanEmojiText(w.word), {
      x: x + 0.28,
      y: 1.65,
      w: cardW - 0.56,
      h: 0.85,
      align: 'center',
      valign: 'middle',
      fontFace: FONT_HEAD,
      fontSize: cols === 2 ? 23 : 20,
      bold: true,
      color: pal.primaryDark,
      autoFit: true,
    });

    s.addText(parseBoldRuns(w.meaning, cols === 2 ? 17 : 15.5, '1E293B', { bold: true }), {
      x: x + 0.3,
      y: 2.75,
      w: cardW - 0.6,
      h: 1.85,
      valign: 'top',
      autoFit: true,
    });

    s.addShape('roundRect', {
      x: x + 0.24,
      y: 4.82,
      w: cardW - 0.48,
      h: 1.5,
      fill: { color: 'FFFFFF', transparency: 15 },
      line: { color: border, width: 1.5, dashType: 'dash' },
      rectRadius: 0.16,
    });

    s.addText(parseBoldRuns(w.analogy, 13.5, '334155', { italic: true }), {
      x: x + 0.36,
      y: 4.92,
      w: cardW - 0.72,
      h: 1.3,
      valign: 'middle',
      autoFit: true,
    });
  });
}

function renderComparisonTable(s, data, pal) {
  addSlideHeader(s, data.title || 'Quick Comparison', data.subtitle || 'Side-by-side breakdown', pal);
  const headers = data.headers || [];
  const tableRows = data.rows || [];
  if (!headers.length || !tableRows.length) return;

  const rows = [
    headers.map((h) => ({
      text: cleanEmojiText(h),
      options: {
        bold: true,
        fontFace: FONT_HEAD,
        fontSize: 16,
        color: 'FFFFFF',
        fill: { color: pal.primary },
        align: 'left',
        valign: 'middle',
      },
    })),
    ...tableRows.slice(0, 6).map((r, rIdx) =>
      r.map((cell, cIdx) => ({
        text: cleanEmojiText(cell),
        options: {
          bold: cIdx === 0,
          fontFace: FONT_BODY,
          fontSize: 14.5,
          color: cIdx === 0 ? '0F172A' : '1E293B',
          fill: { color: rIdx % 2 === 0 ? 'FFFFFF' : pal.cardBgs[1] },
          valign: 'middle',
        },
      }))
    ),
  ];

  s.addTable(rows, {
    x: 0.65,
    y: 1.4,
    w: 12.03,
    rowH: 0.85,
    border: { pt: 1.5, color: stripHex(pal.cardBorders[1]) },
  });
}

function renderSplitHighlight(s, data, pal) {
  addSlideHeader(s, data.title || 'In Real Life & Watch Out', data.subtitle || 'Applications & common traps', pal);

  // Left Card
  s.addShape('roundRect', {
    x: 0.65,
    y: 1.4,
    w: 5.8,
    h: 5.25,
    fill: { color: pal.cardBgs[1] },
    line: { color: pal.cardBorders[1], width: 2.5 },
    rectRadius: 0.24,
  });

  s.addText(cleanEmojiText(data.leftTitle || 'In Real Life'), {
    x: 0.95,
    y: 1.65,
    w: 5.2,
    h: 0.72,
    fontFace: FONT_HEAD,
    fontSize: 20,
    bold: true,
    color: pal.primaryDark,
    autoFit: true,
  });

  s.addText(parseBoldRuns(data.leftBody || '', 15, '1E293B'), {
    x: 0.95,
    y: 2.48,
    w: 5.2,
    h: data.leftTakeaway ? 2.45 : 3.9,
    valign: 'top',
    autoFit: true,
  });

  if (data.leftTakeaway) {
    s.addShape('roundRect', {
      x: 0.9,
      y: 5.1,
      w: 5.3,
      h: 1.3,
      fill: { color: 'FFFFFF' },
      line: { color: pal.cardBorders[1], width: 2 },
      rectRadius: 0.18,
    });
    s.addText(parseBoldRuns(`Key Takeaway: ${data.leftTakeaway}`, 13.5, pal.primaryDark, { bold: true }), {
      x: 1.08,
      y: 5.18,
      w: 4.94,
      h: 1.14,
      valign: 'middle',
      autoFit: true,
    });
  }

  // Right Card
  s.addShape('roundRect', {
    x: 6.85,
    y: 1.4,
    w: 5.8,
    h: 5.25,
    fill: { color: 'FFF1F2' },
    line: { color: 'F43F5E', width: 2.5 },
    rectRadius: 0.24,
  });

  s.addText(cleanEmojiText(data.rightTitle || 'Watch Out: Myth vs. Reality'), {
    x: 7.15,
    y: 1.65,
    w: 5.2,
    h: 0.72,
    fontFace: FONT_HEAD,
    fontSize: 20,
    bold: true,
    color: '9F1239',
    autoFit: true,
  });

  (data.rightItems || []).slice(0, 2).forEach((item, idx) => {
    const y = 2.48 + idx * 2.02;
    s.addShape('roundRect', {
      x: 7.1,
      y,
      w: 5.3,
      h: 1.82,
      fill: { color: 'FFFFFF' },
      line: { color: 'FECDD3', width: 1.5 },
      rectRadius: 0.16,
    });
    s.addText(
      [
        { text: `${cleanEmojiText(item.label)}\n`, options: { bold: true, color: 'BE123C', fontSize: 13.5 } },
        { text: cleanEmojiText(item.text), options: { bold: false, color: '065F46', fontSize: 13.5 } },
      ],
      {
        x: 7.3,
        y: y + 0.1,
        w: 4.9,
        h: 1.62,
        valign: 'middle',
        fontFace: FONT_BODY,
        autoFit: true,
      }
    );
  });
}

function renderFillBlanks(s, data, pal) {
  addSlideHeader(s, data.title || 'Class Challenge: Fill in the Blanks', data.subtitle || 'Use the Word Bank', pal);
  const wordBank = data.wordBank || [];
  const sentences = (data.sentences || []).slice(0, 4);

  if (wordBank.length) {
    s.addShape('roundRect', {
      x: 0.65,
      y: 1.32,
      w: 12.03,
      h: 0.88,
      fill: { color: pal.cardBgs[0] },
      line: { color: pal.cardBorders[0], width: 2.5, dashType: 'dash' },
      rectRadius: 0.2,
    });
    s.addText(`Word Bank:   ${wordBank.join('   •   ')}`, {
      x: 0.9,
      y: 1.32,
      w: 11.53,
      h: 0.88,
      align: 'center',
      valign: 'middle',
      fontFace: FONT_HEAD,
      fontSize: 17,
      bold: true,
      color: '0F172A',
      autoFit: true,
    });
  }

  const rowGap = sentences.length <= 2 ? 1.55 : sentences.length === 3 ? 1.3 : 1.05;
  const rowH = sentences.length <= 2 ? 1.1 : sentences.length === 3 ? 1.0 : 0.86;
  const startY = sentences.length <= 2 ? 2.8 : 2.48;

  sentences.forEach((sent, idx) => {
    const y = startY + idx * rowGap;
    s.addShape('roundRect', {
      x: 0.65,
      y,
      w: 12.03,
      h: rowH,
      fill: { color: 'FFFFFF' },
      line: { color: pal.cardBorders[1], width: 2 },
      rectRadius: 0.16,
    });
    s.addText(parseBoldRuns(String(sent).replace(/_____/g, '____________'), sentences.length <= 3 ? 17 : 16, '0F172A', { bold: true }), {
      x: 0.95,
      y,
      w: 11.43,
      h: rowH,
      valign: 'middle',
      autoFit: true,
    });
  });
}

function renderQuizMcq(s, data, pal, slideIndex) {
  addSlideHeader(s, data.title || 'Quick Class Quiz', data.subtitle || 'Choose A, B, C, or D', pal);
  const questions = (data.questions || []).slice(0, 3);
  const isThree = questions.length >= 3;
  const cardH = isThree ? 1.66 : 2.38;
  const stepY = isThree ? 1.85 : 2.65;
  const startY = isThree ? 1.28 : 1.45;

  questions.forEach((q, idx) => {
    const y = startY + idx * stepY;
    s.addShape('roundRect', {
      x: 0.65,
      y,
      w: 12.03,
      h: cardH,
      fill: { color: 'FFFFFF' },
      line: { color: pal.cardBorders[(slideIndex + idx) % pal.cardBorders.length], width: 2.5 },
      rectRadius: 0.2,
    });

    s.addText(cleanEmojiText(q.question), {
      x: 0.95,
      y: y + (isThree ? 0.08 : 0.16),
      w: 11.43,
      h: isThree ? 0.52 : 0.72,
      valign: 'middle',
      fontFace: FONT_HEAD,
      fontSize: isThree ? 15.5 : 18,
      bold: true,
      color: '0F172A',
      autoFit: true,
    });

    (q.options || []).slice(0, 4).forEach((opt, oIdx) => {
      const ox = 0.95 + (oIdx % 2) * 5.82;
      const oy = y + (isThree ? 0.66 : 1.0) + Math.floor(oIdx / 2) * (isThree ? 0.45 : 0.64);
      const oh = isThree ? 0.38 : 0.52;
      s.addShape('roundRect', {
        x: ox,
        y: oy,
        w: 5.58,
        h: oh,
        fill: { color: pal.cardBgs[(slideIndex + idx + oIdx) % pal.cardBgs.length] },
        line: { width: 0 },
        rectRadius: 0.1,
      });
      s.addText(cleanEmojiText(opt), {
        x: ox + 0.16,
        y: oy,
        w: 5.26,
        h: oh,
        valign: 'middle',
        fontFace: FONT_BODY,
        fontSize: isThree ? 12.5 : 14.5,
        bold: true,
        color: '0F172A',
        autoFit: true,
      });
    });
  });
}

function renderDiscussion(s, data, pal) {
  addSlideHeader(s, data.title || 'Think, Pair & Share', data.subtitle || 'Class discussion', pal);
  const prompts = (data.prompts || []).slice(0, 3);

  prompts.forEach((p, idx) => {
    const y = 1.4 + idx * 1.32;
    s.addShape('roundRect', {
      x: 0.75,
      y,
      w: 11.83,
      h: 1.12,
      fill: { color: pal.cardBgs[idx % pal.cardBgs.length] },
      line: { color: pal.cardBorders[idx % pal.cardBorders.length], width: 2 },
      rectRadius: 0.2,
    });
    s.addText(parseBoldRuns(p, 16, '0F172A', { bold: true }), {
      x: 1.05,
      y,
      w: 11.23,
      h: 1.12,
      valign: 'middle',
      autoFit: true,
    });
  });

  if (data.exitTicket) {
    s.addShape('roundRect', {
      x: 0.75,
      y: 5.45,
      w: 11.83,
      h: 1.25,
      fill: { color: 'FEF3C7' },
      line: { color: 'D97706', width: 2.5, dashType: 'dash' },
      rectRadius: 0.22,
    });
    s.addText(parseBoldRuns(`Exit Ticket: ${data.exitTicket}`, 15.5, '78350F', { bold: true }), {
      x: 1.05,
      y: 5.45,
      w: 11.23,
      h: 1.25,
      valign: 'middle',
      autoFit: true,
    });
  }
}

function renderTeacherKey(s, data, pal) {
  addSlideHeader(s, data.title || 'Teacher Cheat Sheet & Answer Key', data.subtitle || 'Skip or hide while presenting', pal);

  s.addShape('roundRect', {
    x: 0.65,
    y: 1.38,
    w: 5.8,
    h: 5.25,
    fill: { color: 'F8FAFC' },
    line: { color: 'CBD5E1', width: 2 },
    rectRadius: 0.22,
  });
  s.addText('Discussion Prompts', {
    x: 0.95,
    y: 1.62,
    w: 5.2,
    h: 0.55,
    fontFace: FONT_HEAD,
    fontSize: 20,
    bold: true,
    color: '0F172A',
  });
  const qsText = (data.discussionPrompts || [])
    .map((q, i) => `${i + 1}. ${cleanEmojiText(q)}`)
    .join('\n\n');
  s.addText(qsText, {
    x: 0.95,
    y: 2.3,
    w: 5.2,
    h: 4.1,
    valign: 'top',
    fontFace: FONT_BODY,
    fontSize: 14.5,
    color: '334155',
    autoFit: true,
  });

  s.addShape('roundRect', {
    x: 6.85,
    y: 1.38,
    w: 5.8,
    h: 5.25,
    fill: { color: 'F8FAFC' },
    line: { color: 'CBD5E1', width: 2 },
    rectRadius: 0.22,
  });
  s.addText('Answer Key', {
    x: 7.15,
    y: 1.62,
    w: 5.2,
    h: 0.55,
    fontFace: FONT_HEAD,
    fontSize: 20,
    bold: true,
    color: '0F172A',
  });
  s.addText(parseBoldRuns(data.answerKey || '', 14, '334155'), {
    x: 7.15,
    y: 2.3,
    w: 5.2,
    h: 4.1,
    valign: 'top',
    autoFit: true,
  });
}

const RENDERERS = {
  cover: renderCover,
  goals: renderGoals,
  process_flow: renderProcessFlow,
  concept_cards: renderConceptCards,
  vocab_cards: renderVocabCards,
  comparison_table: renderComparisonTable,
  split_highlight: renderSplitHighlight,
  fill_blanks: renderFillBlanks,
  quiz_mcq: renderQuizMcq,
  discussion: renderDiscussion,
  teacher_key: renderTeacherKey,
};

export async function exportLessonToPptx(lesson, themeName = 'Playful Classroom') {
  const pal = SLIDE_PALETTES[themeName] || SLIDE_PALETTES['Playful Classroom'];
  const pptx = new PptxGenJS();

  pptx.layout = 'LAYOUT_WIDE';
  pptx.title = lesson?.lessonTitle || 'LessonSpark Classroom Deck';

  const slides = Array.isArray(lesson?.slides) ? lesson.slides : [];
  const createdSlides = [];

  slides.forEach((slideData, idx) => {
    const renderer = RENDERERS[slideData.layout] || renderConceptCards;
    const s = pptx.addSlide();
    createdSlides.push(s);
    renderer(s, slideData, pal, idx);
  });

  const totalSlides = createdSlides.length;
  createdSlides.forEach((s, i) => {
    if (slides[i]?.layout !== 'cover') {
      addSlideNumber(s, i + 1, totalSlides, pal);
    }
  });

  const safeTitle = (lesson?.lessonTitle || 'LessonSpark')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  await pptx.writeFile({ fileName: `${safeTitle || 'lessonspark'}-16x9.pptx` });
}
