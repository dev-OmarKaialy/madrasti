import { TEXTBOOK_PAGE_IMAGE_URL, toArabicDigits } from '../data/textbooks';
import { Textbook } from '../types';
import { PagePreviewCard } from './PagePreviewCard';
import { SafeImage } from './SafeImage';

interface ReferenceViewerSheetProps {
  open: boolean;
  book: Textbook;
  page: number;
  onChangePage: (page: number) => void;
  onExpand: () => void;
  onClose: () => void;
}

export function ReferenceViewerSheet({
  open,
  book,
  page,
  onChangePage,
  onExpand,
  onClose,
}: ReferenceViewerSheetProps) {
  if (!open) return null;

  const canPrev = page > 1;
  const canNext = page < book.totalPages;
  const thumbnails = Array.from(new Set([...book.relatedPages, page])).sort((a, b) => a - b);

  return (
    <div
      className="fixed inset-0 z-40 flex items-end justify-center bg-black/45 backdrop-blur-[2px] animate-fade-in md:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="عارض صفحة الكتاب المرجعية"
      onClick={onClose}
    >
      <section
        className="animate-sheet w-full max-w-[440px] max-h-[88vh] bg-light-surface dark:bg-dark-surface rounded-t-xl border-t border-light-outline-variant dark:border-dark-outline-variant shadow-lg px-page-margin pt-gutter-sm pb-gutter-lg flex flex-col gap-gutter-md overflow-y-auto thin-scroll"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag Handle */}
        <div className="flex justify-center py-gutter-xs">
          <div className="w-10 h-1 rounded-full bg-light-outline-variant dark:bg-dark-outline-variant" />
        </div>

        {/* Sheet Header */}
        <header className="flex items-center justify-between gap-gutter-sm">
          <div className="flex flex-col min-w-0">
            <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
              {book.shortTitle} — {book.grade}
            </h2>
            <span className="font-label text-label-md text-light-primary dark:text-dark-primary tabular-nums">
              صفحة {toArabicDigits(page)} من {toArabicDigits(book.totalPages)}
            </span>
          </div>
          <div className="flex items-center gap-gutter-xs shrink-0">
            <button
              type="button"
              onClick={onExpand}
              aria-label="توسيع بملء الشاشة"
              className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-primary-container dark:hover:bg-dark-primary-container transition-colors duration-state-change active:scale-95"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                open_in_full
              </span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق"
              className="inline-flex items-center justify-center w-9 h-9 rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors duration-state-change active:scale-95"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                close
              </span>
            </button>
          </div>
        </header>

        {/* Page Preview */}
        <PagePreviewCard book={book} page={page} className="h-[340px]" />

        {/* Page Navigation Controls */}
        <div className="flex items-center justify-between gap-gutter-sm">
          <button
            type="button"
            disabled={!canPrev}
            onClick={() => canPrev && onChangePage(page - 1)}
            className="inline-flex items-center gap-gutter-xs bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface px-gutter-md py-gutter-sm rounded-md font-label text-label-md shadow-sm hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high disabled:opacity-45 disabled:pointer-events-none transition-all duration-state-change active:scale-[0.98]"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              chevron_right
            </span>
            <span>الصفحة السابقة</span>
          </button>

          <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            {toArabicDigits(page)}
          </span>

          <button
            type="button"
            disabled={!canNext}
            onClick={() => canNext && onChangePage(page + 1)}
            className="inline-flex items-center gap-gutter-xs bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface px-gutter-md py-gutter-sm rounded-md font-label text-label-md shadow-sm hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high disabled:opacity-45 disabled:pointer-events-none transition-all duration-state-change active:scale-[0.98]"
          >
            <span>الصفحة التالية</span>
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              chevron_left
            </span>
          </button>
        </div>

        {/* Related Source Thumbnails */}
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            صفحات مرجعية ذات صلة
          </span>
          <div className="flex items-center gap-gutter-sm overflow-x-auto pb-gutter-xs thin-scroll">
            {thumbnails.map((thumbPage) => {
              const isSelected = thumbPage === page;
              return (
                <button
                  key={thumbPage}
                  type="button"
                  onClick={() => onChangePage(thumbPage)}
                  className={`flex flex-col items-center gap-1 shrink-0 transition-all duration-state-change active:scale-95 ${
                    isSelected ? 'opacity-100' : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  {book.id === 'physics-9' && thumbPage === 81 ? (
                    <SafeImage
                      src={TEXTBOOK_PAGE_IMAGE_URL}
                      alt={`صفحة ${toArabicDigits(thumbPage)}`}
                      className={`w-12 h-16 rounded-sm object-cover ${
                        isSelected
                          ? 'border-2 border-light-primary dark:border-dark-primary shadow-sm'
                          : 'border border-light-outline-variant dark:border-dark-outline-variant'
                      }`}
                      fallbackIcon="description"
                    />
                  ) : (
                    <div
                      className={`w-12 h-16 rounded-sm bg-[#FCFBF7] dark:bg-dark-surface-container flex flex-col items-center justify-center p-1 gap-1 ${
                        isSelected
                          ? 'border-2 border-light-primary dark:border-dark-primary shadow-sm'
                          : 'border border-light-outline-variant dark:border-dark-outline-variant'
                      }`}
                    >
                      <span className="w-6 h-0.5 bg-light-outline-variant dark:bg-dark-outline rounded-full" />
                      <span className="w-7 h-0.5 bg-light-outline-variant/70 dark:bg-dark-outline/70 rounded-full" />
                      <span className="w-5 h-0.5 bg-muted-gold rounded-full" />
                      <span className="w-7 h-0.5 bg-light-outline-variant/70 dark:bg-dark-outline/70 rounded-full" />
                    </div>
                  )}
                  <span
                    className={`font-label text-label-sm tabular-nums ${
                      isSelected
                        ? 'text-light-primary dark:text-dark-primary'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                  >
                    {toArabicDigits(thumbPage)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
