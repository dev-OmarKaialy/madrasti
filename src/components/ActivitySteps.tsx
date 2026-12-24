import { MASCOT_ASSETS } from '../data/textbooks';
import { ActivityStage } from '../types';
import { SafeImage } from './SafeImage';

interface ActivityStepsProps {
  stage: ActivityStage;
}

const STEPS: { id: ActivityStage; label: string; gif: string; alt: string }[] = [
  { id: 'searching', label: 'جارٍ البحث في الكتاب...', gif: MASCOT_ASSETS.searching, alt: 'البحث في الكتاب' },
  { id: 'reading', label: 'جارٍ قراءة المحتوى...', gif: MASCOT_ASSETS.reading, alt: 'قراءة المحتوى' },
  { id: 'writing', label: 'جارٍ إعداد الإجابة...', gif: MASCOT_ASSETS.loading, alt: 'إعداد الإجابة' },
];

const ORDER: ActivityStage[] = ['searching', 'reading', 'writing'];

export function ActivitySteps({ stage }: ActivityStepsProps) {
  const currentIdx = ORDER.indexOf(stage);

  return (
    <section aria-label="حالات نشاط المساعد" className="flex flex-col gap-gutter-sm">
      {STEPS.map((step, idx) => {
        if (idx > currentIdx) return null;
        const isDone = idx < currentIdx;
        const isActive = idx === currentIdx;

        return (
          <div
            key={step.id}
            className={`animate-fade-up inline-flex items-center gap-gutter-sm rounded-md px-gutter-md py-gutter-sm w-fit border shadow-sm transition-colors duration-state-change ${
              isActive
                ? 'bg-light-primary-container dark:bg-dark-primary-container border-light-primary dark:border-dark-primary'
                : 'bg-light-surface dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant'
            }`}
          >
            <div className="w-9 h-9 rounded-sm bg-light-surface shrink-0 flex items-center justify-center p-0.5 overflow-hidden">
              <SafeImage
                src={step.gif}
                alt={step.alt}
                className="w-full h-full object-contain"
                fallbackIcon="auto_stories"
              />
            </div>
            <span
              className={`font-label text-label-md ${
                isActive
                  ? 'text-light-on-primary-container dark:text-dark-on-primary-container'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }`}
            >
              {step.label}
            </span>
            {isDone && (
              <span
                className="material-symbols-outlined material-symbols-filled text-[16px] text-light-primary dark:text-dark-primary"
                aria-hidden="true"
              >
                check_circle
              </span>
            )}
          </div>
        );
      })}
    </section>
  );
}
