import { MASCOT_ASSETS } from '../data/textbooks';
import { SafeImage } from './SafeImage';

interface OfflineScreenProps {
  onBack: () => void;
  onRetry: () => void;
}

export function OfflineScreen({ onBack, onRetry }: OfflineScreenProps) {
  return (
    <div className="min-h-screen w-full flex flex-col justify-between bg-light-background dark:bg-dark-background">
      {/* Minimal Header */}
      <header className="flex items-center justify-between px-page-margin md:px-gutter-lg h-14 border-b border-light-outline-variant/70 dark:border-dark-outline-variant bg-light-background dark:bg-dark-surface-container-low">
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={onBack}
            aria-label="رجوع"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors duration-state-change active:scale-95"
          >
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              arrow_forward
            </span>
          </button>
          <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
            مساعد الكتاب
          </span>
        </div>
      </header>

      {/* Dedicated Offline State */}
      <main className="flex-1 flex flex-col items-center justify-center px-page-margin text-center gap-gutter-lg">
        <div className="animate-fade-up w-40 h-40 rounded-xl bg-light-background flex items-center justify-center p-2 dark:border-2 dark:border-dark-secondary shadow-sm">
          <SafeImage
            src={MASCOT_ASSETS.noConnection}
            alt="لا يوجد اتصال بالإنترنت"
            className="w-full h-full object-contain animate-float"
            fallbackIcon="wifi_off"
          />
        </div>

        <div className="animate-fade-up animate-delay-1 flex flex-col items-center gap-gutter-sm max-w-[320px]">
          <h1 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface text-balance">
            لا يوجد اتصال بالإنترنت
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
            تحقق من اتصالك بالإنترنت وحاول مجدداً.
          </p>
        </div>

        <button
          type="button"
          onClick={onRetry}
          className="animate-fade-up animate-delay-2 inline-flex items-center justify-center gap-gutter-sm bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary px-gutter-xl py-gutter-sm min-h-[44px] rounded-md font-label text-label-lg shadow-sm hover:bg-deep-forest dark:hover:opacity-90 transition-all duration-state-change active:scale-[0.98]"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            refresh
          </span>
          <span>إعادة المحاولة</span>
        </button>
      </main>

      <div className="h-8" />
    </div>
  );
}

interface MaintenanceScreenProps {
  onReturn: () => void;
}

export function MaintenanceScreen({ onReturn }: MaintenanceScreenProps) {
  return (
    <div className="min-h-screen w-full flex flex-col justify-between bg-light-background dark:bg-dark-background">
      {/* Minimal Header */}
      <header className="flex items-center justify-between px-page-margin md:px-gutter-lg h-14 border-b border-light-outline-variant/70 dark:border-dark-outline-variant bg-light-background dark:bg-dark-surface-container-low">
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={onReturn}
            aria-label="العودة إلى مدرستي"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors duration-state-change active:scale-95"
          >
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              arrow_forward
            </span>
          </button>
          <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
            مساعد الكتاب
          </span>
        </div>
      </header>

      {/* Dedicated Maintenance State */}
      <main className="flex-1 flex flex-col items-center justify-center px-page-margin text-center gap-gutter-lg">
        <div className="animate-fade-up w-40 h-40 rounded-xl bg-light-background flex items-center justify-center p-2 dark:border-2 dark:border-dark-secondary shadow-sm">
          <SafeImage
            src={MASCOT_ASSETS.maintenance}
            alt="نعمل على تحسين تجربتك"
            className="w-full h-full object-contain animate-float"
            fallbackIcon="build"
          />
        </div>

        <div className="animate-fade-up animate-delay-1 flex flex-col items-center gap-gutter-sm max-w-[320px]">
          <span className="font-label text-label-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-primary dark:text-dark-secondary px-gutter-md py-gutter-xs rounded-full shadow-sm">
            صيانة مجدولة
          </span>
          <h1 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface text-balance">
            نعمل على تحسين تجربتك
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
            المساعد غير متاح مؤقتاً، سنعود قريباً.
          </p>
        </div>

        <button
          type="button"
          onClick={onReturn}
          className="animate-fade-up animate-delay-2 inline-flex items-center justify-center gap-gutter-sm bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-secondary-container dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant px-gutter-lg py-gutter-sm min-h-[44px] rounded-md font-label text-label-lg shadow-sm hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high transition-all duration-state-change active:scale-[0.98]"
        >
          <span>العودة إلى مدرستي</span>
        </button>
      </main>

      <div className="h-8" />
    </div>
  );
}
