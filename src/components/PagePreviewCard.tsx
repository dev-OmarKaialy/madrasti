import { getPageExcerpt, TEXTBOOK_PAGE_IMAGE_URL, toArabicDigits } from '../data/textbooks';
import { Textbook } from '../types';
import { SafeImage } from './SafeImage';

interface PagePreviewCardProps {
  book: Textbook;
  page: number;
  className?: string;
  zoom?: number;
}

export function PagePreviewCard({ book, page, className = '', zoom = 1 }: PagePreviewCardProps) {
  const excerpt = getPageExcerpt(book, page);
  const useScannedImage = book.id === 'physics-9' && page === 81;

  return (
    <div
      className={`relative rounded-md border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden bg-light-background dark:bg-dark-surface shadow-sm ${className}`}
    >
      <div
        className="w-full h-full transition-transform duration-150 origin-center"
        style={{ transform: zoom !== 1 ? `scale(${zoom})` : undefined }}
      >
        {useScannedImage ? (
          <div className="relative w-full h-full min-h-[300px]">
            <SafeImage
              src={TEXTBOOK_PAGE_IMAGE_URL}
              alt={`صفحة ${toArabicDigits(page)} من كتاب ${book.title}`}
              className="w-full h-full object-cover"
              fallbackIcon="menu_book"
              fallbackLabel={book.shortTitle}
            />
            {/* Highlight overlay box matching Stitch design */}
            <div
              className="absolute right-4 left-4 h-14 border-2 border-muted-gold bg-light-secondary-container/40 rounded-sm pointer-events-none"
              style={{ top: `${excerpt.highlightTopPercent}%` }}
            />
          </div>
        ) : (
          <div className="w-full h-full min-h-[300px] p-gutter-lg flex flex-col justify-between bg-[#FCFBF7] dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
            <div className="flex flex-col gap-gutter-md">
              {/* Textbook running header */}
              <div className="flex items-center justify-between border-b border-light-outline-variant/70 dark:border-dark-outline-variant pb-gutter-xs text-[11px] font-label text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <span>{excerpt.chapterTitle}</span>
                <span className="tabular-nums">صفحة {toArabicDigits(page)}</span>
              </div>

              <h3 className="font-headline text-title-lg text-light-primary dark:text-dark-primary">
                {excerpt.sectionTitle}
              </h3>

              {/* Highlighted reference paragraph */}
              <div className="border-2 border-muted-gold bg-light-secondary-container/60 dark:bg-dark-secondary-container/45 rounded-sm p-gutter-sm">
                <p className="font-body text-body-sm leading-relaxed text-light-on-surface dark:text-dark-on-surface">
                  {excerpt.highlightedText}
                </p>
              </div>

              {excerpt.equation && (
                <div
                  dir="ltr"
                  className="bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant/70 dark:border-dark-outline-variant rounded-sm px-gutter-md py-gutter-sm text-center font-mono text-mono-md text-light-primary dark:text-dark-primary"
                >
                  {excerpt.equation}
                </div>
              )}

              <div className="flex flex-col gap-gutter-xs">
                {excerpt.paragraphs.map((p, idx) => (
                  <p
                    key={idx}
                    className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed"
                  >
                    {p}
                  </p>
                ))}
              </div>
            </div>

            {excerpt.figureCaption ? (
              <div className="mt-gutter-md pt-gutter-sm border-t border-dashed border-light-outline-variant/80 dark:border-dark-outline-variant text-[12px] font-body text-light-on-surface-variant dark:text-dark-on-surface-variant text-center">
                {excerpt.figureCaption}
              </div>
            ) : (
              <div className="mt-gutter-md pt-gutter-xs border-t border-light-outline-variant/50 dark:border-dark-outline-variant flex items-center justify-between text-[11px] font-label text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <span>{book.title}</span>
                <span className="tabular-nums">{toArabicDigits(page)} / {toArabicDigits(book.totalPages)}</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
