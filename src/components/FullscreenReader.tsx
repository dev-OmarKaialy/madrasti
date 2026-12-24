import { useState } from 'react';
import { TEXTBOOK_PAGE_IMAGE_URL, toArabicDigits } from '../data/textbooks';
import { Textbook } from '../types';
import { PagePreviewCard } from './PagePreviewCard';
import { SafeImage } from './SafeImage';

interface FullscreenReaderProps {
  open: boolean;
  book: Textbook;
  page: number;
  onChangePage: (page: number) => void;
  onAskAboutPage: (page: number) => void;
  onClose: () => void;
}

export function FullscreenReader({
  open,
  book,
  page,
  onChangePage,
  onAskAboutPage,
  onClose,
}: FullscreenReaderProps) {
  const [zoom, setZoom] = useState(1);

  if (!open) return null;

  const canPrev = page > 1;
  const canNext = page < book.totalPages;
  const thumbnails = Array.from(new Set([...book.relatedPages, page])).sort((a, b) => a - b);

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-between bg-light-background dark:bg-dark-background animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="قارئ الكتاب بملء الشاشة"
    >
      {/* Minimal Reading Toolbar */}
      <header className="flex items-center justify-between px-page-margin md:px-gutter-lg h-14 bg-light-surface dark:bg-dark-surface-container-low border-b border-light-outline-variant/70 dark:border-dark-outline-variant shrink-0">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-gutter-xs text-light-primary dark:text-dark-primary font-label text-label-md hover:opacity-80 transition-opacity duration-state-change active:scale-95 whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            arrow_forward
          </span>
          <span>العودة للمحادثة</span>
        </button>

        <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface tabular-nums whitespace-nowrap">
          صفحة {toArabicDigits(page)} / {toArabicDigits(book.totalPages)}
        </span>

        <div className="flex items-center gap-gutter-xs">
          <button
            type="button"
            aria-label="تصغير"
            onClick={() => setZoom((z) => Math.max(0.85, Number((z - 0.15).toFixed(2))))}
            className="inline-flex items-center justify-center w-9 h-9 rounded-full text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors duration-state-change active:scale-95"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              zoom_out
            </span>
          </button>
          <span className="hidden sm:inline font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums min-w-[40px] text-center">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            aria-label="تكبير"
            onClick={() => setZoom((z) => Math.min(1.6, Number((z + 0.15).toFixed(2))))}
            className="inline-flex items-center justify-center w-9 h-9 rounded-full text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors duration-state-change active:scale-95"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              zoom_in
            </span>
          </button>
        </div>
      </header>

      {/* Zoomable Original Textbook Page */}
      <main className="flex-1 p-page-margin md:p-gutter-xl flex items-center justify-center bg-light-surface-container-low/50 dark:bg-dark-background overflow-auto thin-scroll">
        <div className="animate-fade-up w-full max-w-[680px]">
          <PagePreviewCard book={book} page={page} zoom={zoom} className="min-h-[480px] md:min-h-[580px]" />
        </div>
      </main>

      {/* Bottom Reading Bar */}
      <footer className="bg-light-surface dark:bg-dark-surface-container-low border-t border-light-outline-variant/70 dark:border-dark-outline-variant px-page-margin md:px-gutter-lg py-gutter-sm flex flex-col gap-gutter-sm shrink-0">
        <div className="max-w-[680px] w-full mx-auto flex flex-col gap-gutter-sm">
          {/* Contextual Action + Page Navigation */}
          <div className="flex items-center justify-between gap-gutter-sm">
            <button
              type="button"
              disabled={!canPrev}
              aria-label="الصفحة السابقة"
              onClick={() => canPrev && onChangePage(page - 1)}
              className="inline-flex items-center justify-center w-11 h-11 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high disabled:opacity-45 disabled:pointer-events-none transition-all duration-state-change active:scale-95"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                chevron_right
              </span>
            </button>

            <button
              type="button"
              onClick={() => onAskAboutPage(page)}
              className="flex-1 inline-flex items-center justify-center gap-gutter-xs bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary px-gutter-md py-gutter-sm min-h-[44px] rounded-md font-label text-label-lg shadow-sm hover:bg-deep-forest dark:hover:opacity-90 transition-all duration-state-change active:scale-[0.98]"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                auto_awesome
              </span>
              <span>اسأل عن هذه الصفحة</span>
            </button>

            <button
              type="button"
              disabled={!canNext}
              aria-label="الصفحة التالية"
              onClick={() => canNext && onChangePage(page + 1)}
              className="inline-flex items-center justify-center w-11 h-11 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high disabled:opacity-45 disabled:pointer-events-none transition-all duration-state-change active:scale-95"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                chevron_left
              </span>
            </button>
          </div>

          {/* Collapsible Page Thumbnail Strip */}
          <div className="flex items-center gap-gutter-sm overflow-x-auto pt-gutter-xs border-t border-light-outline-variant/70 dark:border-dark-outline-variant thin-scroll">
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0">
              الفهرس المصغّر:
            </span>
            {thumbnails.map((thumbPage) => {
              const isSelected = thumbPage === page;
              return (
                <button
                  key={thumbPage}
                  type="button"
                  onClick={() => onChangePage(thumbPage)}
                  className="flex flex-col items-center gap-0.5 shrink-0 transition-transform duration-state-change active:scale-95"
                >
                  {book.id === 'physics-9' && thumbPage === 81 ? (
                    <SafeImage
                      src={TEXTBOOK_PAGE_IMAGE_URL}
                      alt={`صفحة ${toArabicDigits(thumbPage)}`}
                      className={`w-9 h-12 rounded-sm object-cover ${
                        isSelected
                          ? 'border-2 border-light-primary dark:border-dark-primary shadow-sm'
                          : 'border border-light-outline-variant dark:border-dark-outline-variant opacity-70 hover:opacity-100'
                      }`}
                      fallbackIcon="description"
                    />
                  ) : (
                    <div
                      className={`w-9 h-12 rounded-sm bg-[#FCFBF7] dark:bg-dark-surface-container flex items-center justify-center font-label text-[11px] tabular-nums ${
                        isSelected
                          ? 'border-2 border-light-primary dark:border-dark-primary text-light-primary dark:text-dark-primary shadow-sm'
                          : 'border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant opacity-75 hover:opacity-100'
                      }`}
                    >
                      {toArabicDigits(thumbPage)}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </footer>
    </div>
  );
}
