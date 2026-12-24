import { useMemo, useState } from 'react';
import { getBookById } from '../data/textbooks';
import { Conversation } from '../types';

interface HistoryViewProps {
  conversations: Conversation[];
  activeConversationId: string | null;
  onBack: () => void;
  onNewChat: () => void;
  onSelectConversation: (conversationId: string) => void;
  onDeleteConversation: (conversationId: string) => void;
}

const GROUP_LABELS: Record<'today' | 'yesterday' | 'earlier', string> = {
  today: 'اليوم',
  yesterday: 'أمس',
  earlier: 'سابقاً',
};

export function HistoryView({
  conversations,
  activeConversationId,
  onBack,
  onNewChat,
  onSelectConversation,
  onDeleteConversation,
}: HistoryViewProps) {
  const [query, setQuery] = useState('');
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const grouped = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = q
      ? conversations.filter((c) => {
          const book = getBookById(c.bookId);
          return (
            c.title.toLowerCase().includes(q) ||
            book.shortTitle.toLowerCase().includes(q) ||
            c.messages.some((m) => m.text.toLowerCase().includes(q))
          );
        })
      : conversations;

    const groups: { key: 'today' | 'yesterday' | 'earlier'; items: Conversation[] }[] = [
      { key: 'today', items: filtered.filter((c) => c.group === 'today') },
      { key: 'yesterday', items: filtered.filter((c) => c.group === 'yesterday') },
      { key: 'earlier', items: filtered.filter((c) => c.group === 'earlier') },
    ];
    return groups.filter((g) => g.items.length > 0);
  }, [conversations, query]);

  return (
    <div
      className="min-h-screen w-full flex flex-col bg-light-background dark:bg-dark-background"
      onClick={() => openMenuId && setOpenMenuId(null)}
    >
      {/* Header */}
      <header className="flex items-center justify-between px-page-margin md:px-gutter-lg h-14 border-b border-light-outline-variant/70 dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface-container-low shrink-0">
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={onBack}
            aria-label="رجوع"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors duration-state-change active:scale-95"
          >
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              arrow_forward
            </span>
          </button>
          <h1 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
            سجل المحادثات
          </h1>
        </div>

        <button
          type="button"
          onClick={onNewChat}
          className="inline-flex items-center gap-gutter-xs bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary px-gutter-md py-gutter-xs min-h-[36px] rounded-md font-label text-label-md shadow-sm hover:bg-deep-forest dark:hover:opacity-90 transition-all duration-state-change active:scale-[0.98] whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            add
          </span>
          <span>محادثة جديدة</span>
        </button>
      </header>

      {/* Search Bar + Grouped Conversations */}
      <main className="flex-1 w-full max-w-[680px] mx-auto px-page-margin md:px-gutter-lg py-gutter-md md:py-gutter-lg flex flex-col gap-gutter-lg">
        {/* Search */}
        <label className="animate-fade-up flex items-center gap-gutter-sm bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-md px-gutter-md py-gutter-sm shadow-sm focus-within:border-light-primary dark:focus-within:border-dark-primary focus-within:ring-1 focus-within:ring-light-primary dark:focus-within:ring-dark-primary transition-all duration-state-change">
          <span
            className="material-symbols-outlined text-[20px] text-light-on-surface-variant dark:text-dark-on-surface-variant"
            aria-hidden="true"
          >
            search
          </span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث في المحادثات السابقة..."
            className="flex-1 border-0 bg-transparent p-0 font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant focus:outline-none focus:ring-0"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="مسح البحث"
              className="text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                close
              </span>
            </button>
          )}
        </label>

        {grouped.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center gap-gutter-sm">
            <span
              className="material-symbols-outlined text-[40px] text-light-outline dark:text-dark-outline"
              aria-hidden="true"
            >
              forum
            </span>
            <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              {query ? 'لا توجد محادثات مطابقة لبحثك' : 'لا توجد محادثات محفوظة بعد'}
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {query ? 'جرّب كلمات مفتاحية أخرى أو اسم المادة.' : 'ابدأ محادثة جديدة لطرح سؤالك عن الكتاب المدرسي.'}
            </p>
          </div>
        ) : (
          grouped.map((group, gIdx) => (
            <section
              key={group.key}
              className={`animate-fade-up flex flex-col gap-gutter-sm ${gIdx === 1 ? 'animate-delay-1' : gIdx >= 2 ? 'animate-delay-2' : ''}`}
            >
              <h2 className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {GROUP_LABELS[group.key]}
              </h2>

              {group.items.map((conv) => {
                const book = getBookById(conv.bookId);
                const isActive = conv.id === activeConversationId;
                const menuOpen = openMenuId === conv.id;

                return (
                  <article
                    key={conv.id}
                    className={`relative flex items-start justify-between gap-gutter-sm p-gutter-md rounded-md border shadow-sm transition-all duration-state-change cursor-pointer ${
                      isActive
                        ? 'bg-light-primary-container/50 dark:bg-dark-primary-container/50 border-light-primary dark:border-dark-primary'
                        : 'bg-light-surface dark:bg-dark-surface-container-low border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary/50 dark:hover:border-dark-primary/60 hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
                    }`}
                    onClick={() => onSelectConversation(conv.id)}
                  >
                    <div className="flex flex-col gap-gutter-xs min-w-0 flex-1">
                      <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                        {conv.title}
                      </h3>
                      <div className="flex items-center gap-gutter-sm flex-wrap text-body-sm">
                        <span className="font-label text-label-sm bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant text-light-primary dark:text-dark-primary px-gutter-sm py-0.5 rounded">
                          {book.shortTitle}
                        </span>
                        <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {conv.updatedAtLabel}
                        </span>
                      </div>
                    </div>

                    <div className="relative shrink-0" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        aria-label="خيارات المحادثة"
                        onClick={() => setOpenMenuId(menuOpen ? null : conv.id)}
                        className="text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface p-gutter-xs rounded-full transition-colors duration-state-change"
                      >
                        <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                          more_vert
                        </span>
                      </button>

                      {menuOpen && (
                        <div className="absolute left-0 top-9 z-20 min-w-[160px] bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md shadow-lg py-1 animate-fade-in">
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              onSelectConversation(conv.id);
                            }}
                            className="w-full text-right flex items-center gap-gutter-sm px-gutter-md py-gutter-sm text-body-sm text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
                          >
                            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                              open_in_new
                            </span>
                            <span>فتح المحادثة</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              onDeleteConversation(conv.id);
                            }}
                            className="w-full text-right flex items-center gap-gutter-sm px-gutter-md py-gutter-sm text-body-sm text-light-error dark:text-dark-error hover:bg-light-error-container/40 dark:hover:bg-dark-error-container/30"
                          >
                            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                              delete
                            </span>
                            <span>حذف المحادثة</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </section>
          ))
        )}
      </main>
    </div>
  );
}
