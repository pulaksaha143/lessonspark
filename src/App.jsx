import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Upload,
  BookOpen,
  AlertCircle,
  Sparkles,
  Plus,
  X,
  ChevronLeft,
  ChevronRight,
  Trash2,
} from 'lucide-react';
import UploadPanel from './components/UploadPanel';
import SlideDeckPreview from './components/SlideDeckPreview';
import { getThemeByColorOrName } from './data/themes';
import { getGeminiConfig } from './config/aiConfig';
import { SAMPLE_LESSON } from './data/sampleLesson';
import { generateLessonFromImages } from './services/geminiService';
import { exportLessonToPptx } from './services/pptxService';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

function setNestedValue(obj, path, value) {
  if (!path || path.length === 0) return value;
  const [head, ...rest] = path;
  if (Array.isArray(obj)) {
    const copy = [...obj];
    copy[head] = rest.length === 0 ? value : setNestedValue(copy[head], rest, value);
    return copy;
  }
  const base = obj && typeof obj === 'object' ? obj : {};
  return {
    ...base,
    [head]: rest.length === 0 ? value : setNestedValue(base[head], rest, value),
  };
}

export default function App() {
  const { apiKey } = getGeminiConfig();

  const [selectedPhotos, setSelectedPhotos] = useState([]);
  const [gradeLevel, setGradeLevel] = useState('Grades 6–8');
  const [themeName, setThemeName] = useState('Playful Classroom');
  const [maxSlides, setMaxSlides] = useState(8);

  const [lesson, setLesson] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [progressStep, setProgressStep] = useState('');
  const [error, setError] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const isDownloadingRef = useRef(false);
  const photosRef = useRef([]);

  useEffect(() => {
    photosRef.current = selectedPhotos;
  }, [selectedPhotos]);

  useEffect(() => {
    return () => {
      photosRef.current.forEach((p) => URL.revokeObjectURL(p.previewUrl));
    };
  }, []);

  const handleAddFiles = useCallback((fileList) => {
    const incoming = Array.from(fileList || []);
    const valid = incoming.filter((f) => ALLOWED_IMAGE_TYPES.includes(f.type) || f.type.startsWith('image/'));
    if (valid.length === 0) {
      setError('Please select valid image files (JPG, PNG, or WebP).');
      return;
    }
    if (valid.length < incoming.length) {
      setError('Some non-image files were skipped.');
    } else {
      setError('');
    }

    const added = valid.map((file) => ({
      id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2, 8)}`,
      file,
      previewUrl: URL.createObjectURL(file),
    }));

    setSelectedPhotos((prev) => [...prev, ...added]);
  }, []);

  const handleRemovePhoto = (id) => {
    setSelectedPhotos((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((p) => p.id !== id);
    });
  };

  const handleMovePhoto = (index, direction) => {
    setSelectedPhotos((prev) => {
      const targetIdx = index + direction;
      if (targetIdx < 0 || targetIdx >= prev.length) return prev;
      const copy = [...prev];
      [copy[index], copy[targetIdx]] = [copy[targetIdx], copy[index]];
      return copy;
    });
  };

  const handleClearPhotos = () => {
    setSelectedPhotos((prev) => {
      prev.forEach((p) => URL.revokeObjectURL(p.previewUrl));
      return [];
    });
  };

  const handleLoadSample = () => {
    setError('');
    setLesson({ ...SAMPLE_LESSON, gradeLevel });
  };

  const handleGenerate = async () => {
    if (selectedPhotos.length === 0) {
      setError('Please upload at least one textbook page photo first.');
      return;
    }
    if (!apiKey) {
      setError('Add GEMINI_API_KEY to your .env file to generate from photos.');
      return;
    }

    const safeMaxSlides = Math.max(1, parseInt(maxSlides, 10) || 8);

    setError('');
    setIsGenerating(true);
    setProgressStep(
      selectedPhotos.length > 1
        ? `1. Preparing ${selectedPhotos.length} textbook pages...`
        : '1. Reading textbook page & designing colorful classroom slides...'
    );

    try {
      const generated = await generateLessonFromImages({
        files: selectedPhotos.map((p) => p.file),
        gradeLevel,
        themeName,
        maxSlides: safeMaxSlides,
        onStatus: setProgressStep,
      });

      setLesson(generated);
    } catch (err) {
      setError(err.message || 'Something went wrong while generating the lesson.');
    } finally {
      setIsGenerating(false);
      setProgressStep('');
    }
  };

  const handleUpdateSlideField = useCallback((slideIdx, path, value) => {
    setLesson((prev) => {
      if (!prev || !Array.isArray(prev.slides)) return prev;
      const nextSlides = [...prev.slides];
      nextSlides[slideIdx] = setNestedValue(nextSlides[slideIdx], path, value);
      return { ...prev, slides: nextSlides };
    });
  }, []);

  const handleDownloadPptx = async () => {
    if (isDownloadingRef.current || !lesson) return;
    isDownloadingRef.current = true;
    try {
      await exportLessonToPptx(lesson, themeName);
    } catch (err) {
      setError(err?.message || 'Could not export the PowerPoint file.');
    } finally {
      isDownloadingRef.current = false;
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files?.length) {
      handleAddFiles(e.dataTransfer.files);
    }
  };

  const activeTheme = getThemeByColorOrName(themeName, lesson?.themeColor);
  const photoCount = selectedPhotos.length;

  return (
    <div className="min-h-screen bg-slate-100/80 text-slate-800">
      <UploadPanel
        selectedCount={photoCount}
        gradeLevel={gradeLevel}
        onChangeGradeLevel={setGradeLevel}
        themeName={themeName}
        onChangeThemeName={setThemeName}
        maxSlides={maxSlides}
        onChangeMaxSlides={setMaxSlides}
        onGenerate={handleGenerate}
        onPrint={handleDownloadPptx}
        onResetLesson={() => setLesson(null)}
        isGenerating={isGenerating}
        progressStep={progressStep}
        hasLesson={Boolean(lesson)}
      />

      {error && (
        <div className="mx-auto max-w-3xl mt-3 px-3 sm:px-4">
          <div className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm text-red-800">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
            <span>{error}</span>
          </div>
        </div>
      )}

      {!lesson && (
        <main className="mx-auto max-w-2xl px-3 py-6 sm:px-4 sm:py-12">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`rounded-3xl border-2 border-dashed bg-white p-5 sm:p-9 text-center transition-all ${
              isDragging
                ? 'border-blue-500 bg-blue-50/50 scale-[1.01]'
                : 'border-slate-300 hover:border-slate-400'
            }`}
          >
            <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
              <Upload className="w-5 h-5" />
            </div>

            <h1 className="text-lg sm:text-xl font-bold text-slate-900 font-display leading-snug">
              Turn textbook pages into a collaborative classroom PPT
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-500">
              Upload one or multiple photos — we combine all pages into one unified 16:9 PowerPoint.
            </p>

            {/* Mobile-first multi-photo grid */}
            {photoCount > 0 && (
              <div className="mt-5 text-left">
                <div className="flex items-center justify-between mb-2.5 px-0.5">
                  <span className="text-xs font-bold text-slate-700">
                    {photoCount} {photoCount === 1 ? 'page' : 'pages'} selected (in slide order)
                  </span>
                  <button
                    type="button"
                    onClick={handleClearPhotos}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400 hover:text-red-600 py-1 px-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Clear all
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                  {selectedPhotos.map((photo, idx) => (
                    <div
                      key={photo.id}
                      className="relative rounded-2xl border border-slate-200 bg-slate-50 p-1.5 flex flex-col gap-1.5"
                    >
                      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-white">
                        <img
                          src={photo.previewUrl}
                          alt={`Page ${idx + 1}`}
                          className="h-full w-full object-cover"
                        />
                        <span className="absolute top-1.5 left-1.5 rounded-lg bg-slate-900/80 px-2 py-0.5 text-[10px] font-bold text-white">
                          Page {idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemovePhoto(photo.id)}
                          aria-label={`Remove page ${idx + 1}`}
                          className="absolute top-1 right-1 flex h-6 w-6 items-center justify-center rounded-full bg-white/95 text-slate-600 shadow-xs hover:text-red-600 active:scale-95"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between gap-1">
                        <button
                          type="button"
                          onClick={() => handleMovePhoto(idx, -1)}
                          disabled={idx === 0}
                          aria-label="Move earlier"
                          className="flex-1 inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white py-1 text-slate-600 disabled:opacity-35 active:bg-slate-100"
                        >
                          <ChevronLeft className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-[10px] font-semibold text-slate-400 truncate max-w-[48px] text-center">
                          {photo.file.name}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleMovePhoto(idx, 1)}
                          disabled={idx === photoCount - 1}
                          aria-label="Move later"
                          className="flex-1 inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white py-1 text-slate-600 disabled:opacity-35 active:bg-slate-100"
                        >
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}

                  {/* Add more tile */}
                  <label className="cursor-pointer rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 hover:bg-blue-50/40 hover:border-blue-400 flex flex-col items-center justify-center gap-1.5 min-h-[120px] text-slate-500 hover:text-blue-600 transition-colors p-2">
                    <Plus className="w-5 h-5" />
                    <span className="text-[11px] font-bold">Add pages</span>
                    <input
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => {
                        if (e.target.files?.length) handleAddFiles(e.target.files);
                        e.target.value = '';
                      }}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            )}

            {/* Mobile-first stacked full-width action buttons */}
            <div className="mt-5 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-center gap-2.5">
              {photoCount > 0 ? (
                <button
                  type="button"
                  onClick={handleGenerate}
                  disabled={isGenerating}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 sm:py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 active:scale-[0.99] transition-all"
                >
                  <Sparkles className="w-4 h-4" />
                  Generate PPT ({photoCount} {photoCount === 1 ? 'Page' : 'Pages'})
                </button>
              ) : (
                <label className="w-full sm:w-auto cursor-pointer inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 sm:py-2.5 text-sm font-semibold text-white hover:bg-blue-700 active:scale-[0.99] transition-all">
                  <Upload className="w-4 h-4" />
                  Choose Textbook Photos
                  <input
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => {
                      if (e.target.files?.length) handleAddFiles(e.target.files);
                      e.target.value = '';
                    }}
                    className="hidden"
                  />
                </label>
              )}

              <button
                type="button"
                onClick={handleLoadSample}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 sm:py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 active:scale-[0.99] transition-all"
              >
                <BookOpen className="w-4 h-4 text-amber-500" />
                Try Sample Slides
              </button>
            </div>
          </div>
        </main>
      )}

      <SlideDeckPreview
        lesson={lesson}
        theme={activeTheme}
        onUpdateSlideField={handleUpdateSlideField}
      />
    </div>
  );
}
