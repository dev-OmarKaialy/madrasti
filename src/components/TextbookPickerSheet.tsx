import { TEXTBOOKS } from '../data/textbooks';
import { Textbook } from '../types';
import { SafeImage } from './SafeImage';

interface TextbookPickerSheetProps {
  open: boolean;
  activeBookId: string;
  onSelect: (book: Textbook) => void;
  onClose: () => void;
}

export function TextbookPickerSheet({
  open,
  activeBookId,
  onSelect,
  onClose,
}: TextbookPickerSheetProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/45 backdrop-blur-[2px] animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="اختيار الكتاب المدرسي"
      onClick={onClose}
    >
      <section
        className="animate-sheet w-full max-w-[440px] bg-light-surface dark:bg-dark-surface rounded-t-xl md:rounded-xl border-t md:border border-light-outline-variant dark:border-dark-outline-variant shadow-lg px-page-margin pt-gutter-sm pb-gutter-lg flex flex-col gap-gutter-md"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag Handle (mobile) */}
        <div className="flex justify-center py-gutter-xs md:hidden">
          <div className="w-10 h-1 rounded-full bg-light-outline-variant dark:bg-dark-outline-variant" />
        </div>

        {/* Sheet Header */}
        <header className="flex items-center justify-between pt-1 md:pt-gutter-sm">
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              اختر الكتاب المدرسي
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              الصف التاسع الأساسي · الفصل الدراسي الأول
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors duration-state-change active:scale-95"
          >
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        {/* Context Notice */}
        <div className="flex items-center gap-gutter-sm bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant px-gutter-md py-gutter-sm rounded-md">
          <span
            className="material-symbols-outlined text-[18px] text-light-primary dark:text-dark-primary shrink-0"
            aria-hidden="true"
          >
            info
          </span>
          <p className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface">
            تغيير الكتاب يبدأ سياقاً دراسياً جديداً مرتبطاً بمحتوى الكتاب المختار.
          </p>
        </div>

        {/* Textbook List */}
        <div className="flex flex-col gap-gutter-sm max-h-[60vh] overflow-y-auto thin-scroll">
          {TEXTBOOKS.map((book) => {
            const isActive = book.id === activeBookId;
            return (
              <button
                key={book.id}
                type="button"
                onClick={() => onSelect(book)}
                className={`w-full text-right flex items-center gap-gutter-md p-gutter-sm rounded-md transition-all duration-state-change active:scale-[0.99] shadow-sm ${
                  isActive
                    ? 'bg-light-primary-container dark:bg-dark-primary-container border-2 border-light-primary dark:border-dark-primary'
                    : 'bg-light-surface dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary/50 dark:hover:border-dark-primary/60 hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
                }`}
              >
                <SafeImage
                  src={book.coverUrl}
                  alt={`غلاف كتاب ${book.title}`}
                  className="w-12 h-16 rounded-sm object-cover border border-light-outline-variant dark:border-dark-outline-variant shrink-0"
                  fallbackIcon="book"
                />
                <div className="flex-1 min-w-0 flex flex-col gap-gutter-xs">
                  <div className="flex items-center gap-gutter-xs flex-wrap">
                    <h3
                      className={`font-title text-title-md ${
                        isActive
                          ? 'text-light-on-primary-container dark:text-dark-on-primary-container'
                          : 'text-light-on-surface dark:text-dark-on-surface'
                      }`}
                    >
                      {book.title}
                    </h3>
                    {isActive && (
                      <span className="font-label text-label-sm bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary px-gutter-sm py-0.5 rounded-full whitespace-nowrap">
                        مُفعّل
                      </span>
                    )}
                  </div>
                  <p
                    className={`font-body text-body-sm ${
                      isActive
                        ? 'text-light-on-primary-container dark:text-dark-on-primary-container'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                  >
                    {isActive ? `${book.unitLabel} · ${book.accentLabel}` : `${book.grade} · ${book.accentLabel}`}
                  </p>
                </div>
                {isActive && (
                  <span
                    className="material-symbols-outlined material-symbols-filled text-[22px] text-light-primary dark:text-dark-primary shrink-0"
                    aria-hidden="true"
                  >
                    check_circle
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
