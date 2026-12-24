import React, { useEffect, useRef } from 'react';

interface MessageComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onStop?: () => void;
  isGenerating?: boolean;
  placeholder?: string;
}

export function MessageComposer({
  value,
  onChange,
  onSubmit,
  onStop,
  isGenerating = false,
  placeholder = 'اسأل عن كتابك...',
}: MessageComposerProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 128)}px`;
  }, [value]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!isGenerating && value.trim()) {
        onSubmit();
      }
    }
  };

  const canSend = value.trim().length > 0 && !isGenerating;

  return (
    <div
      className={`flex items-end gap-gutter-sm bg-light-surface dark:bg-dark-surface-container rounded-lg px-gutter-md py-gutter-sm shadow-sm transition-all duration-state-change border ${
        isGenerating
          ? 'border-light-primary dark:border-dark-primary'
          : 'border-light-outline-variant dark:border-dark-outline-variant focus-within:border-light-primary dark:focus-within:border-dark-primary focus-within:ring-1 focus-within:ring-light-primary dark:focus-within:ring-dark-primary'
      }`}
    >
      <textarea
        ref={textareaRef}
        rows={1}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        aria-label={placeholder}
        className="flex-1 resize-none border-0 bg-transparent p-gutter-xs font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant focus:outline-none focus:ring-0 max-h-32 leading-6"
      />

      {isGenerating ? (
        <button
          type="button"
          onClick={onStop}
          aria-label="إيقاف التوليد"
          className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-on-surface dark:bg-dark-on-surface text-light-surface dark:text-dark-background shrink-0 hover:bg-light-primary dark:hover:bg-dark-primary transition-colors duration-state-change active:scale-95"
        >
          <span
            className="material-symbols-outlined material-symbols-filled text-[18px]"
            aria-hidden="true"
          >
            stop
          </span>
        </button>
      ) : (
        <button
          type="button"
          onClick={onSubmit}
          disabled={!canSend}
          aria-label="إرسال"
          className={`inline-flex items-center justify-center w-9 h-9 rounded-full shrink-0 transition-all duration-state-change ${
            canSend
              ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-deep-forest dark:hover:opacity-90 active:scale-95'
              : 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant opacity-60 cursor-not-allowed'
          }`}
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            arrow_upward
          </span>
        </button>
      )}
    </div>
  );
}
