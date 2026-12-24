import { toArabicDigits } from '../data/textbooks';
import { Textbook } from '../types';
import { PagePreviewCard } from './PagePreviewCard';

interface TabletSourcePaneProps {
  book: Textbook;
  page: number;
  onChangePage: (page: number) => void;
  onExpand: () => void;
  onAskAboutPage: (page: number) => void;
}

export function TabletSourcePane({
  book,
  page,
  onChangePage,
  onExpand,
  onAskAboutPage,
}: TabletSourcePaneProps) {
  const canPrev = page > 1;
  const canNext = page < book.totalPages;

  return (
    <aside
      aria-label="عارض المصدر"
      className="hidden md:flex md:col-span-5 flex-col justify-between bg-light-surface-container-low dark:bg-dark-surface-container-low/40 p-gutter-md lg:p-gutter-lg gap-gutter-md animate-fade-up border-r border-transparent"
    >
      <header className="flex items-center justify-between gap-gutter-sm">
        <div className="flex flex-col min-w-0">
          <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
            مصدر الكتاب المدرسي
          </h2>
          <span className="font-label text-label-sm text-light-primary dark:text-dark-secondary tabular-nums">
            صفحة {toArabicDigits(page)} من {toArabicDigits(book.totalPages)}
          </span>
        </div>
        <button
          type="button"
          onClick={onExpand}
          aria-label="تكبير بملء الشاشة"
          className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant shadow-sm transition-colors hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high active:scale-95 shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            open_in_full
          </span>
        </button>
      </header>

      <div className="flex-1 flex flex-col min-h-[420px] max-h-[calc(100vh-220px)]">
        <PagePreviewCard book={book} page={page} className="flex-1 h-full" />
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-gutter-xs">
        <button
          type="button"
          disabled={!canPrev}
          onClick={() => canPrev && onChangePage(page - 1)}
          className="inline-flex items-center gap-gutter-xs bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface px-gutter-sm py-gutter-xs min-h-[38px] rounded-md font-label text-label-md shadow-sm transition-colors hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high disabled:opacity-45 disabled:pointer-events-none whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            chevron_right
          </span>
          <span>السابقة</span>
        </button>

        <button
          type="button"
          onClick={() => onAskAboutPage(page)}
          className="inline-flex items-center gap-gutter-xs bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary px-gutter-md py-gutter-xs min-h-[38px] rounded-md font-label text-label-md shadow-sm transition-all hover:bg-deep-forest dark:hover:opacity-90 active:scale-[0.98] whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            auto_awesome
          </span>
          <span>اسأل عن الصفحة</span>
        </button>

        <button
          type="button"
          disabled={!canNext}
          onClick={() => canNext && onChangePage(page + 1)}
          className="inline-flex items-center gap-gutter-xs bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface px-gutter-sm py-gutter-xs min-h-[38px] rounded-md font-label text-label-md shadow-sm transition-colors hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high disabled:opacity-45 disabled:pointer-events-none whitespace-nowrap"
        >
          <span>التالية</span>
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            chevron_left
          </span>
        </button>
      </footer>
    </aside>
  );
}
