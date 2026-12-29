import { THEMES } from '../data/themes';
import { getGeminiConfig } from '../config/aiConfig';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function isTransientHighDemand(status, apiMsg = '') {
  const lower = apiMsg.toLowerCase();
  return (
    status === 503 ||
    status === 429 ||
    status === 500 ||
    status === 404 ||
    lower.includes('high demand') ||
    lower.includes('overloaded') ||
    lower.includes('try again later') ||
    lower.includes('unavailable') ||
    lower.includes('no longer available')
  );
}

export function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      const base64 = result.split(',')[1];
      resolve({ base64, mimeType: file.type || 'image/jpeg' });
    };
    reader.onerror = () => reject(new Error('Could not read the uploaded image file.'));
    reader.readAsDataURL(file);
  });
}

export function resizeAndEncodeImage(file, maxDim = 1600, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        if (width >= height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        fileToBase64(file).then(resolve, reject);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      const dataUrl = canvas.toDataURL('image/jpeg', quality);
      const base64 = dataUrl.split(',')[1];
      resolve({ base64, mimeType: 'image/jpeg' });
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      fileToBase64(file).then(resolve, reject);
    };
    img.src = objectUrl;
  });
}

function normalizeSlidesPayload(parsed, { gradeLevel, themeColor, maxSlides }) {
  const rawSlides = Array.isArray(parsed?.slides) ? parsed.slides : [];
  const validSlides = rawSlides
    .filter((s) => s && typeof s === 'object' && typeof s.layout === 'string')
    .slice(0, Math.max(1, maxSlides));

  if (validSlides.length === 0) {
    throw new Error('AI did not return valid slides. Please try generating again.');
  }

  return {
    lessonTitle: String(parsed?.lessonTitle || validSlides[0]?.title || 'Classroom Lesson'),
    gradeLevel: String(parsed?.gradeLevel || gradeLevel),
    themeColor: String(parsed?.themeColor || themeColor),
    slides: validSlides,
  };
}

export async function generateLessonFromImages({ files, gradeLevel, themeName, maxSlides = 8, onStatus }) {
  const gemini = getGeminiConfig();

  if (!gemini.apiKey) {
    throw new Error('Please add GEMINI_API_KEY to your .env file first.');
  }

  if (gemini.models.length === 0) {
    throw new Error('Please configure GEMINI_MODEL in your .env file.');
  }

  const fileList = Array.isArray(files) ? files.filter(Boolean) : [files].filter(Boolean);
  if (fileList.length === 0) {
    throw new Error('Please upload at least one textbook page photo.');
  }

  const targetSlides = Math.max(1, Math.floor(Number(maxSlides) || 8));
  if (onStatus) {
    onStatus(
      fileList.length > 1
        ? `1. Preparing ${fileList.length} textbook pages...`
        : '1. Reading textbook page...'
    );
  }

  const encodedPages = await Promise.all(fileList.map((f) => resizeAndEncodeImage(f)));
  const themeColor = THEMES[themeName]?.themeColor || 'pastel-blue';
  const multiPageNote =
    encodedPages.length > 1
      ? `\nMULTI-PAGE COLLABORATIVE DECK RULE:\n- You are given ${encodedPages.length} textbook page photos in reading order (Page 1 to Page ${encodedPages.length}).\n- Synthesize ALL ${encodedPages.length} pages into ONE unified, cohesive classroom presentation—connecting ideas, vocabulary, diagrams, and practice questions seamlessly across all pages rather than treating each page separately.\n`
      : '';

  const systemPrompt = `You are an expert curriculum designer and classroom teacher.
Analyze the uploaded textbook page ${encodedPages.length > 1 ? 'images' : 'image'} and design a complete, colorful, human-styled 16:9 classroom PowerPoint presentation for ${gradeLevel} students.
${multiPageNote}
CRITICAL SLIDE BUDGET RULE:
- You MUST plan a COMPLETE lesson arc (beginning, teaching slides, student practice/check, and wrap-up/teacher key) in AT MOST ${targetSlides} slides total (aim for ${targetSlides} slides, never exceed ${targetSlides}).
- Do NOT generate extra slides beyond ${targetSlides}. If ${targetSlides} is small (e.g. 3–5), merge ideas smartly so every essential part of the textbook page is still taught cleanly inside ${targetSlides} slides. If ${targetSlides} is larger (e.g. 10–14), expand across rich varied layouts without repeating the same layout monotonously.
- Keep emojis minimal or omitted across titles and text so the slides look clean, authentic, and teacher-designed.
- Never include drawing activities.
- Wrap key vocabulary terms inside **double asterisks** ONLY inside body/explanation paragraphs—never inside titles, headings, vocabulary words, or quiz questions.

Choose dynamically from these 11 slide layouts (pick whichever mix and order best teaches THIS textbook topic within ${targetSlides} slides):

1. "cover":
   { "layout": "cover", "badge": "TODAY'S CLASSROOM LESSON", "title": "Engaging lesson title", "subtitle": "3-4 clear sentences hooking students and explaining why this topic matters." }

2. "goals":
   { "layout": "goals", "title": "What We Will Discover Today", "subtitle": "Learning goals", "items": ["Goal 1", "Goal 2", "Goal 3"] } (2 to 4 concise goals)

3. "process_flow":
   { "layout": "process_flow", "title": "How It Works", "subtitle": "Step-by-step flow", "steps": ["Step 1", "Step 2", "Step 3", "Step 4"], "didYouKnow": "Optional surprising real-world fact." } (3 to 5 short steps, under 6 words each)

4. "concept_cards":
   { "layout": "concept_cards", "title": "Key Ideas", "subtitle": "Core concepts", "cards": [{ "heading": "Concept title", "body": "2-3 clear sentences with **bold** terms." }] } (2 to 3 cards per slide; you may create multiple concept_cards slides if the topic has 4–6 big ideas)

5. "vocab_cards":
   { "layout": "vocab_cards", "title": "Word Explorer", "subtitle": "Key terms", "cards": [{ "word": "Term", "meaning": "Clear definition", "analogy": "Everyday comparison" }] } (2 to 3 cards per slide)

6. "comparison_table":
   { "layout": "comparison_table", "title": "Quick Comparison", "subtitle": "Side-by-side breakdown", "headers": ["Feature", "Concept A", "Concept B"], "rows": [["Row 1", "...", "..."]] } (3 to 5 rows)

7. "split_highlight":
   { "layout": "split_highlight", "title": "In Real Life & Watch Out", "subtitle": "Applications and common traps", "leftTitle": "In Real Life", "leftBody": "Everyday example", "leftTakeaway": "1-sentence takeaway", "rightTitle": "Watch Out: Myth vs. Reality", "rightItems": [{ "label": "Myth: ...", "text": "Reality: ...", "tone": "warn" }] }

8. "fill_blanks":
   { "layout": "fill_blanks", "title": "Class Challenge: Fill in the Blanks", "subtitle": "Use the Word Bank", "wordBank": ["word1", "word2", "word3"], "sentences": ["1. Sentence with _____.", "2. Sentence with _____."] } (3 to 4 sentences per slide)

9. "quiz_mcq":
   { "layout": "quiz_mcq", "title": "Quick Class Quiz", "subtitle": "Choose A, B, C, or D", "questions": [{ "question": "1. Question?", "options": ["A) ...", "B) ...", "C) ...", "D) ..."], "answer": "A" }] } (2 to 3 questions per slide)

10. "discussion":
    { "layout": "discussion", "title": "Think, Pair & Share", "subtitle": "Class discussion", "prompts": ["1. Open-ended question?", "2. Why do you think...?"], "exitTicket": "Optional 1-sentence exit ticket reflection." }

11. "teacher_key":
    { "layout": "teacher_key", "title": "Teacher Cheat Sheet & Answer Key", "subtitle": "Skip or hide while presenting", "discussionPrompts": ["Verbal prompt 1", "Verbal prompt 2"], "answerKey": "Concise answer key covering all quiz/blank activities in this deck." }

If the image is completely blurry, blank, or not educational text/diagrams, return {"error": "unreadable_image"} instead.

Return ONLY valid JSON matching:
{
  "lessonTitle": "Lesson title",
  "gradeLevel": "${gradeLevel}",
  "themeColor": "${themeColor}",
  "slides": [ ... up to ${targetSlides} slide objects ... ]
}`;

  const imageParts = encodedPages.flatMap((page, idx) => [
    ...(encodedPages.length > 1 ? [{ text: `Page ${idx + 1}:` }] : []),
    {
      inline_data: {
        mime_type: page.mimeType,
        data: page.base64,
      },
    },
  ]);

  const payload = JSON.stringify({
    contents: [
      {
        parts: [{ text: systemPrompt }, ...imageParts],
      },
    ],
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.7,
    },
  });

  if (onStatus) {
    onStatus(
      encodedPages.length > 1
        ? `1. Synthesizing ${encodedPages.length} pages into a unified slide deck...`
        : '1. Reading textbook page & designing colorful classroom slides...'
    );
  }

  let response = null;
  let lastErrorMsg = '';

  for (let i = 0; i < gemini.models.length; i++) {
    const model = gemini.models[i];
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(gemini.apiKey)}`;

    if (i > 0 && onStatus) {
      onStatus(`1. Primary model busy — trying fallback (${model})...`);
    }

    response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
    });

    if (response.ok) break;

    let apiMsg = '';
    try {
      const errData = await response.json();
      apiMsg = errData?.error?.message || '';
    } catch {
      // ignore JSON parse error
    }

    if (response.status === 400 || response.status === 401 || response.status === 403 || apiMsg.toLowerCase().includes('api key')) {
      throw new Error('Invalid or unauthorized Gemini API key. Please check GEMINI_API_KEY in your .env file.');
    }

    lastErrorMsg = apiMsg || `Gemini API error (${response.status}).`;

    if (isTransientHighDemand(response.status, apiMsg) && i < gemini.models.length - 1) {
      await sleep(800);
      continue;
    }

    if (isTransientHighDemand(response.status, apiMsg)) {
      throw new Error(
        'Gemini free-tier servers are experiencing high demand right now. Please wait a few seconds and click Generate again.'
      );
    }

    throw new Error(lastErrorMsg);
  }

  const data = await response.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!rawText) {
    throw new Error('Gemini returned an empty response. Please try again with a clearer photo.');
  }

  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error('Could not parse the AI response. Please try generating again.');
  }

  if (parsed?.error === 'unreadable_image') {
    throw new Error('This photo was hard to read. Try uploading a brighter, clearer photo of the textbook page.');
  }

  return normalizeSlidesPayload(parsed, {
    gradeLevel,
    themeColor,
    maxSlides: targetSlides,
  });
}

export async function generateLessonFromImage({ file, ...rest }) {
  return generateLessonFromImages({ files: [file], ...rest });
}
