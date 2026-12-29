import React, { useRef } from 'react';
import { RefreshCw, ImagePlus } from 'lucide-react';

export function FormattedText({ text = '', className = '', as: Tag = 'span', onBlur }) {
  const parts = String(text).split(/(\*\*.*?\*\*)/g);
  return (
    <Tag
      contentEditable
      suppressContentEditableWarning
      onBlur={onBlur}
      className={className}
    >
      {parts.map((part, idx) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return (
            <strong key={idx} className="font-extrabold">
              {part.slice(2, -2)}
            </strong>
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </Tag>
  );
}

export function IllustrationSlot({
  slot,
  src,
  alt,
  isLoading,
  onRegenerate,
  onUploadCustom,
  className = '',
  borderColor = '#E2E8F0',
}) {
  const inputRef = useRef(null);

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (reader.result) onUploadCustom(slot, reader.result);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div
      className={`group relative overflow-hidden rounded-2xl bg-white flex items-center justify-center shrink-0 ${className}`}
      style={{ border: `2px solid ${borderColor}` }}
    >
      {isLoading ? (
        <div className="w-full h-full animate-shimmer flex items-center justify-center">
          <span className="text-[11px] font-semibold text-slate-400">Drawing...</span>
        </div>
      ) : src ? (
        <img
          src={src}
          alt={alt}
          className="w-full h-full object-contain p-1.5"
        />
      ) : (
        <div className="text-xs text-slate-400 p-2 text-center">No image</div>
      )}

      {/* Hover actions — hidden in print */}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFile}
        className="hidden"
      />
      <div className="no-print absolute bottom-1.5 right-1.5 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          type="button"
          onClick={() => onRegenerate(slot)}
          disabled={isLoading}
          title="Regenerate illustration"
          className="flex items-center gap-1 rounded-lg bg-white/95 px-2 py-1 text-[10px] font-bold text-slate-700 shadow-sm border border-slate-200 hover:bg-slate-50"
        >
          <RefreshCw className={`w-3 h-3 ${isLoading ? 'animate-spin' : ''}`} />
          Redo
        </button>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          title="Upload your own image"
          className="flex items-center rounded-lg bg-white/95 p-1 text-slate-700 shadow-sm border border-slate-200 hover:bg-slate-50"
        >
          <ImagePlus className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
}
