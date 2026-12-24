import { useEffect, useRef, useState } from 'react';
import { ActivitySteps } from './components/ActivitySteps';
import { FullscreenReader } from './components/FullscreenReader';
import { HistoryView } from './components/HistoryView';
import { MessageComposer } from './components/MessageComposer';
import { ReferenceViewerSheet } from './components/ReferenceViewerSheet';
import { ResponseContent } from './components/ResponseContent';
import { SafeImage } from './components/SafeImage';
import { MaintenanceScreen, OfflineScreen } from './components/StatusScreens';
import { TabletSourcePane } from './components/TabletSourcePane';
import { TextbookPickerSheet } from './components/TextbookPickerSheet';
import {
  getBookById,
  MASCOT_ASSETS,
  SEEDED_CONVERSATIONS,
  toArabicDigits,
} from './data/textbooks';
import { getSimulatedAnswer, pickRandomOutcome } from './data/mockResponses';
import { ActivityStage, AppView, ChatMessage, Conversation, Textbook, ThemeMode } from './types';

const STORAGE_KEYS = {
  conversations: 'book_assistant_conversations_v1',
  activeBookId: 'book_assistant_book_v1',
  theme: 'book_assistant_theme_v1',
};

function loadSavedConversations(): Conversation[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.conversations);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // ignore storage read error
  }
  return SEEDED_CONVERSATIONS;
}

function loadSavedTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.theme);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // ignore
  }
  return 'light';
}

function loadSavedBookId(): string {
  try {
    return localStorage.getItem(STORAGE_KEYS.activeBookId) || 'physics-9';
  } catch {
    return 'physics-9';
  }
}

function formatArabicTime(date: Date): string {
  const hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const period = hours >= 12 ? 'م' : 'ص';
  const h12 = hours % 12 || 12;
  return `${toArabicDigits(h12)}:${toArabicDigits(minutes)} ${period}`;
}

function parseMetaBlock(rawText: string): {
  cleanText: string;
  citations?: number[];
  followUps?: string[];
} {
  const match = rawText.match(/<!--META:(\{[\s\S]*?\})-->/);
  if (!match) {
    return { cleanText: rawText.replace(/<!--META:[\s\S]*$/, '').trimEnd() };
  }
  try {
    const parsed = JSON.parse(match[1]) as { citations?: number[]; followUps?: string[] };
    const citations = Array.isArray(parsed.citations)
      ? parsed.citations.filter((n) => typeof n === 'number' && Number.isFinite(n)).slice(0, 4)
      : undefined;
    const followUps = Array.isArray(parsed.followUps)
      ? parsed.followUps.filter((s) => typeof s === 'string' && s.trim().length > 0).slice(0, 3)
      : undefined;
    return {
      cleanText: rawText.replace(match[0], '').trim(),
      citations,
      followUps,
    };
  } catch {
    return { cleanText: rawText.replace(match[0], '').trim() };
  }
}

function getPlainCopyText(msg: ChatMessage): string {
  if (msg.blocks && msg.blocks.length > 0) {
    return msg.blocks
      .map((b) => {
        if (b.type === 'heading' || b.type === 'paragraph' || b.type === 'equation') return b.text || '';
        if (b.type === 'ordered-list' && b.items) {
          return b.items
            .map((item, i) => `${i + 1}. ${item.title ? item.title + ' ' : ''}${item.body}${item.equation ? '\n' + item.equation : ''}`)
            .join('\n');
        }
        if (b.type === 'table' && b.table) {
          return [b.table.headers.join(' | '), ...b.table.rows.map((r) => r.join(' | '))].join('\n');
        }
        return '';
      })
      .filter(Boolean)
      .join('\n\n');
  }
  return msg.text;
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(loadSavedTheme);
  const [conversations, setConversations] = useState<Conversation[]>(loadSavedConversations);
  const [activeBookId, setActiveBookId] = useState<string>(loadSavedBookId);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [view, setView] = useState<AppView>(() => (navigator.onLine ? 'welcome' : 'offline'));
  const [previousView, setPreviousView] = useState<AppView>('welcome');

  const [composerText, setComposerText] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [activityStage, setActivityStage] = useState<ActivityStage | null>(null);

  const [pickerOpen, setPickerOpen] = useState(false);
  const [refSheetOpen, setRefSheetOpen] = useState(false);
  const [readerOpen, setReaderOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activePage, setActivePage] = useState<number>(() => getBookById(loadSavedBookId()).defaultPage);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [contextNotice, setContextNotice] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const chatScrollRef = useRef<HTMLDivElement>(null);
  const pendingOfflineRetryRef = useRef<{ prompt: string; pageNumber?: number } | null>(null);

  const activeConversation = conversations.find((c) => c.id === activeConversationId) || null;
  const activeBook = getBookById(activeConversation ? activeConversation.bookId : activeBookId);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_KEYS.theme, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  // Persist conversations
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.conversations, JSON.stringify(conversations));
    } catch {
      // ignore
    }
  }, [conversations]);

  // Persist active book
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.activeBookId, activeBookId);
    } catch {
      // ignore
    }
  }, [activeBookId]);

  // Real online/offline listener
  useEffect(() => {
    const handleOffline = () => {
      setPreviousView((prev) => (view !== 'offline' ? view : prev));
      setView('offline');
    };
    const handleOnline = () => {
      setView((curr) => (curr === 'offline' ? previousView || 'welcome' : curr));
    };
    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);
    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, [view, previousView]);

  // Auto scroll chat stream
  useEffect(() => {
    if (view === 'chat' && chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [activeConversation?.messages, activityStage, view]);

  // Brief subtle notice timeout
  useEffect(() => {
    if (!contextNotice) return;
    const t = window.setTimeout(() => setContextNotice(null), 2600);
    return () => window.clearTimeout(t);
  }, [contextNotice]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
    setMenuOpen(false);
  };

  const startNewChat = (bookOverride?: Textbook) => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    setIsGenerating(false);
    setActivityStage(null);
    setActiveConversationId(null);
    setComposerText('');
    setMenuOpen(false);
    if (bookOverride) {
      setActiveBookId(bookOverride.id);
      setActivePage(bookOverride.defaultPage);
    }
    setView('welcome');
  };

  const handleSelectBook = (book: Textbook) => {
    setPickerOpen(false);
    if (book.id === activeBookId && !activeConversationId) return;
    setActiveBookId(book.id);
    setActivePage(book.defaultPage);
    if (activeConversationId) {
      setActiveConversationId(null);
      setView('welcome');
    }
    setContextNotice(`تم التبديل إلى كتاب ${book.shortTitle}`);
  };

  const handleOpenCitation = (page: number) => {
    setActivePage(page);
    if (activeConversationId) {
      setConversations((prev) =>
        prev.map((c) => (c.id === activeConversationId ? { ...c, activePage: page } : c))
      );
    }
    // Mobile opens bottom sheet; desktop/tablet updates persistent split viewer
    if (window.innerWidth < 768) {
      setRefSheetOpen(true);
    }
  };

  const handleCopyMessage = async (msg: ChatMessage) => {
    const text = getPlainCopyText(msg);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // fallback copy via textarea
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedId(msg.id);
    window.setTimeout(() => setCopiedId((prev) => (prev === msg.id ? null : prev)), 1800);
  };

  const handleDeleteConversation = (convId: string) => {
    setConversations((prev) => prev.filter((c) => c.id !== convId));
    if (activeConversationId === convId) {
      setActiveConversationId(null);
      setView('welcome');
    }
    setMenuOpen(false);
  };

  const handleStopGeneration = () => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    setIsGenerating(false);
    setActivityStage(null);
    if (activeConversationId) {
      setConversations((prev) =>
        prev.map((c) => {
          if (c.id !== activeConversationId) return c;
          return {
            ...c,
            messages: c.messages.map((m) =>
              m.status === 'streaming' ? { ...m, status: 'stopped' } : m
            ),
          };
        })
      );
    }
  };

  const waitWithAbort = (ms: number, signal: AbortSignal) =>
    new Promise<boolean>((resolve) => {
      if (signal.aborted) {
        resolve(false);
        return;
      }
      const timer = window.setTimeout(() => {
        signal.removeEventListener('abort', onAbort);
        resolve(true);
      }, ms);
      const onAbort = () => {
        window.clearTimeout(timer);
        resolve(false);
      };
      signal.addEventListener('abort', onAbort, { once: true });
    });

  const sendPrompt = async (promptText: string, options?: { pageNumber?: number; retryMsgId?: string; isOfflineRetry?: boolean }) => {
    const trimmed = promptText.trim();
    if (!trimmed || isGenerating) return;

    if (!navigator.onLine) {
      pendingOfflineRetryRef.current = { prompt: trimmed, pageNumber: options?.pageNumber };
      setPreviousView(view);
      setView('offline');
      return;
    }

    const nowLabel = formatArabicTime(new Date());
    const targetBook = activeBook;
    let convId = activeConversationId;

    if (!convId) {
      convId = `conv-${Date.now()}`;
      const newConv: Conversation = {
        id: convId,
        title: trimmed.length > 42 ? `${trimmed.slice(0, 42)}…` : trimmed,
        bookId: targetBook.id,
        updatedAtLabel: 'الآن',
        group: 'today',
        activePage: options?.pageNumber ?? targetBook.defaultPage,
        messages: [
          {
            id: `u-${Date.now()}`,
            role: 'user',
            text: trimmed,
            createdAt: nowLabel,
          },
        ],
      };
      setConversations((prev) => [newConv, ...prev]);
      setActiveConversationId(convId);
      setActivePage(options?.pageNumber ?? targetBook.defaultPage);
    } else if (!options?.isOfflineRetry) {
      setConversations((prev) =>
        prev.map((c) => {
          if (c.id !== convId) return c;
          const filteredMsgs = options?.retryMsgId
            ? c.messages.filter((m) => m.id !== options.retryMsgId)
            : [
                ...c.messages,
                {
                  id: `u-${Date.now()}`,
                  role: 'user' as const,
                  text: trimmed,
                  createdAt: nowLabel,
                },
              ];
          return {
            ...c,
            updatedAtLabel: 'الآن',
            messages: filteredMsgs,
          };
        })
      );
    }

    setComposerText('');
    setView('chat');
    setIsGenerating(true);
    setActivityStage('searching');

    const controller = new AbortController();
    abortRef.current = controller;

    const assistantMsgId = `a-${Date.now()}`;
    const outcome = pickRandomOutcome();

    try {
      // Step 1: Searching
      const ok1 = await waitWithAbort(650, controller.signal);
      if (!ok1) return;

      // Outcome: No Internet Connection
      if (outcome === 'offline') {
        pendingOfflineRetryRef.current = { prompt: trimmed, pageNumber: options?.pageNumber };
        setPreviousView('chat');
        setView('offline');
        return;
      }

      // Step 2: Reading
      setActivityStage('reading');
      const ok2 = await waitWithAbort(700, controller.signal);
      if (!ok2) return;

      // Outcome: Recoverable Failure
      if (outcome === 'failed') {
        setConversations((prev) =>
          prev.map((c) => {
            if (c.id !== convId) return c;
            return {
              ...c,
              messages: [
                ...c.messages,
                {
                  id: assistantMsgId,
                  role: 'assistant',
                  text: '',
                  createdAt: formatArabicTime(new Date()),
                  status: 'error',
                  errorMessage: 'لم نتمكن من إكمال طلبك. حاول مرة أخرى.',
                  retryPrompt: trimmed,
                },
              ],
            };
          })
        );
        return;
      }

      // Step 3: Writing (Success path with live word-by-word streaming)
      setActivityStage('writing');
      const ok3 = await waitWithAbort(500, controller.signal);
      if (!ok3) return;

      const answer = getSimulatedAnswer(trimmed, targetBook, options?.pageNumber);
      setActivityStage(null);

      setConversations((prev) =>
        prev.map((c) => {
          if (c.id !== convId) return c;
          return {
            ...c,
            messages: [
              ...c.messages,
              {
                id: assistantMsgId,
                role: 'assistant',
                text: '',
                createdAt: formatArabicTime(new Date()),
                status: 'streaming',
              },
            ],
          };
        })
      );

      // Stream text smoothly word-by-word
      const tokens = answer.text.split(/(\s+)/);
      let accumulated = '';
      for (let i = 0; i < tokens.length; i += 2) {
        accumulated += tokens[i] + (tokens[i + 1] || '');
        const snapshot = accumulated;
        setConversations((prev) =>
          prev.map((c) => {
            if (c.id !== convId) return c;
            return {
              ...c,
              messages: c.messages.map((m) =>
                m.id === assistantMsgId ? { ...m, text: snapshot, status: 'streaming' } : m
              ),
            };
          })
        );
        const okTick = await waitWithAbort(38, controller.signal);
        if (!okTick) return;
      }

      const finalCitations = answer.citations;
      setConversations((prev) =>
        prev.map((c) => {
          if (c.id !== convId) return c;
          return {
            ...c,
            activePage: finalCitations[0],
            messages: c.messages.map((m) =>
              m.id === assistantMsgId
                ? {
                    ...m,
                    text: answer.text,
                    blocks: answer.blocks,
                    citations: finalCitations,
                    followUps: answer.followUps,
                    status: 'done',
                  }
                : m
            ),
          };
        })
      );
      setActivePage(finalCitations[0]);
      pendingOfflineRetryRef.current = null;
    } finally {
      setIsGenerating(false);
      setActivityStage(null);
      abortRef.current = null;
    }
  };

  const handleAskAboutPage = (page: number) => {
    setReaderOpen(false);
    const prompt = `اشرح لي المحتوى الأساسي في صفحة ${toArabicDigits(page)} من كتاب ${activeBook.shortTitle}.`;
    sendPrompt(prompt, { pageNumber: page });
  };

  const handleSelectConversation = (convId: string) => {
    const conv = conversations.find((c) => c.id === convId);
    if (!conv) return;
    setActiveConversationId(conv.id);
    setActiveBookId(conv.bookId);
    setActivePage(conv.activePage ?? getBookById(conv.bookId).defaultPage);
    setView('chat');
    setMenuOpen(false);
  };

  // Dedicated Status Views
  if (view === 'offline') {
    return (
      <OfflineScreen
        onBack={() => {
          pendingOfflineRetryRef.current = null;
          setView(previousView === 'offline' ? 'welcome' : previousView);
        }}
        onRetry={() => {
          const pending = pendingOfflineRetryRef.current;
          if (pending && navigator.onLine) {
            pendingOfflineRetryRef.current = null;
            sendPrompt(pending.prompt, { pageNumber: pending.pageNumber, isOfflineRetry: true });
          } else if (navigator.onLine) {
            setView(previousView === 'offline' ? 'welcome' : previousView);
          }
        }}
      />
    );
  }

  if (view === 'maintenance') {
    return <MaintenanceScreen onReturn={() => setView('welcome')} />;
  }

  if (view === 'history') {
    return (
      <HistoryView
        conversations={conversations}
        activeConversationId={activeConversationId}
        onBack={() => setView(activeConversationId ? 'chat' : 'welcome')}
        onNewChat={() => startNewChat()}
        onSelectConversation={handleSelectConversation}
        onDeleteConversation={handleDeleteConversation}
      />
    );
  }

  const renderOverflowMenu = () => {
    if (!menuOpen) return null;
    return (
      <div
        className="absolute left-0 top-11 z-40 min-w-[200px] bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md shadow-lg py-1 animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => {
            setMenuOpen(false);
            setPickerOpen(true);
          }}
          className="w-full text-right flex items-center gap-gutter-sm px-gutter-md py-gutter-sm text-body-sm text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            menu_book
          </span>
          <span>تغيير الكتاب المدرسي</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setMenuOpen(false);
            setReaderOpen(true);
          }}
          className="w-full text-right flex items-center gap-gutter-sm px-gutter-md py-gutter-sm text-body-sm text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            open_in_full
          </span>
          <span>قارئ الكتاب بملء الشاشة</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setMenuOpen(false);
            setView('history');
          }}
          className="w-full text-right flex items-center gap-gutter-sm px-gutter-md py-gutter-sm text-body-sm text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            history
          </span>
          <span>سجل المحادثات</span>
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          className="w-full text-right flex items-center gap-gutter-sm px-gutter-md py-gutter-sm text-body-sm text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            {theme === 'dark' ? 'light_mode' : 'dark_mode'}
          </span>
          <span>{theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن'}</span>
        </button>

        {activeConversationId && (
          <>
            <div className="my-1 border-t border-light-outline-variant/60 dark:border-dark-outline-variant" />
            <button
              type="button"
              onClick={() => handleDeleteConversation(activeConversationId)}
              className="w-full text-right flex items-center gap-gutter-sm px-gutter-md py-gutter-sm text-body-sm text-light-error dark:text-dark-error hover:bg-light-error-container/40 dark:hover:bg-dark-error-container/30"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                delete
              </span>
              <span>حذف هذه المحادثة</span>
            </button>
          </>
        )}
      </div>
    );
  };

  return (
    <div
      className="min-h-screen w-full flex flex-col bg-light-background dark:bg-dark-background text-light-on-background dark:text-dark-on-background"
      onClick={() => menuOpen && setMenuOpen(false)}
    >
      {/* Unified Responsive Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between px-page-margin md:px-gutter-lg h-14 border-b border-light-outline-variant/70 dark:border-dark-outline-variant bg-light-surface/95 dark:bg-dark-surface-container-low/95 backdrop-blur-sm shrink-0">
        <div className="flex items-center gap-gutter-sm min-w-0">
          <button
            type="button"
            onClick={() => (view === 'chat' ? startNewChat() : setPickerOpen(true))}
            aria-label={view === 'chat' ? 'رجوع' : 'العودة إلى مدرستي'}
            className="inline-flex items-center justify-center w-9 h-9 rounded-full text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors duration-state-change active:scale-95 shrink-0"
          >
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              arrow_forward
            </span>
          </button>

          {/* Mobile & Welcome Header Title */}
          <div className="flex flex-col md:flex-row md:items-center md:gap-gutter-sm min-w-0">
            <span className="font-title text-title-md md:text-title-lg text-light-on-surface dark:text-dark-on-surface whitespace-nowrap shrink-0">
              مساعد الكتاب
            </span>
            <span className="hidden md:inline text-light-outline-variant dark:text-dark-outline-variant" aria-hidden="true">
              |
            </span>
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="text-right font-label text-label-sm md:text-label-md text-light-primary dark:text-dark-secondary hover:opacity-80 transition-opacity truncate whitespace-nowrap"
            >
              {view === 'welcome'
                ? 'منصة مدرستي الوطنية'
                : `${activeBook.shortTitle} · ${activeBook.grade}`}
            </button>
          </div>
        </div>

        <div className="flex items-center gap-gutter-xs md:gap-gutter-sm shrink-0">
          {/* Desktop / Tablet clean text+icon actions */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'التبديل إلى الوضع الفاتح' : 'التبديل إلى الوضع الداكن'}
            className="hidden md:inline-flex items-center justify-center w-9 h-9 rounded-full text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors duration-state-change active:scale-95"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              {theme === 'dark' ? 'light_mode' : 'dark_mode'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setView('history')}
            aria-label="سجل المحادثات"
            className="inline-flex items-center justify-center gap-gutter-xs w-9 h-9 md:w-auto md:px-gutter-md md:py-gutter-xs rounded-full md:rounded-md md:bg-light-surface-container-low md:dark:bg-dark-surface-container md:border md:border-light-outline-variant md:dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low md:hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high font-label text-label-md md:shadow-sm transition-colors duration-state-change active:scale-95 whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[20px] md:text-[18px]" aria-hidden="true">
              history
            </span>
            <span className="hidden md:inline">السجل</span>
          </button>

          {view === 'chat' && (
            <button
              type="button"
              onClick={() => startNewChat()}
              aria-label="محادثة جديدة"
              className="inline-flex items-center justify-center gap-gutter-xs w-9 h-9 md:w-auto md:px-gutter-md md:py-gutter-xs rounded-full md:rounded-md md:bg-light-primary md:dark:bg-dark-primary text-light-on-surface dark:text-dark-on-surface md:text-light-on-primary md:dark:text-dark-on-primary hover:bg-light-surface-container-low md:hover:bg-deep-forest dark:hover:bg-dark-surface-container md:dark:hover:opacity-90 font-label text-label-md md:shadow-sm transition-colors duration-state-change active:scale-95 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[20px] md:text-[18px]" aria-hidden="true">
                edit_square
              </span>
              <span className="hidden md:inline">محادثة جديدة</span>
            </button>
          )}

          <div className="relative" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="المزيد"
              aria-expanded={menuOpen}
              className="inline-flex items-center justify-center w-9 h-9 rounded-full text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors duration-state-change active:scale-95"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                more_vert
              </span>
            </button>
            {renderOverflowMenu()}
          </div>
        </div>
      </header>

      {/* Brief subtle context switch toast */}
      {contextNotice && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-40 bg-light-on-surface dark:bg-dark-surface-container-high text-light-surface dark:text-dark-on-surface px-gutter-md py-gutter-xs rounded-full shadow-md font-label text-label-md animate-fade-up whitespace-nowrap">
          {contextNotice}
        </div>
      )}

      {/* Main Content Area */}
      {view === 'welcome' ? (
        <div className="flex-1 flex flex-col justify-between w-full max-w-[520px] mx-auto">
          <main className="flex-1 flex flex-col items-center justify-center px-page-margin py-gutter-lg gap-gutter-lg">
            {/* Current Textbook Selector */}
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="animate-fade-up inline-flex items-center gap-gutter-sm bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface px-gutter-md py-gutter-sm rounded-full font-label text-label-md shadow-sm hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high dark:hover:border-dark-primary/60 transition-all duration-state-change active:scale-[0.98]"
            >
              <span className="material-symbols-outlined text-[16px] text-light-primary dark:text-dark-secondary" aria-hidden="true">
                menu_book
              </span>
              <span>
                {activeBook.shortTitle} — {activeBook.grade}
              </span>
              <span
                className="material-symbols-outlined text-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant"
                aria-hidden="true"
              >
                expand_more
              </span>
            </button>

            {/* Animated Robot Mascot Identity */}
            <div
              className={`animate-fade-up animate-delay-1 flex items-center justify-center bg-light-background transition-all ${
                theme === 'dark'
                  ? 'w-28 h-28 rounded-xl overflow-hidden border-2 border-dark-secondary bg-light-surface p-1.5 shadow-sm'
                  : 'w-32 h-32'
              }`}
            >
              <SafeImage
                src={MASCOT_ASSETS.reading}
                alt="مساعد الكتاب الذكي"
                className="w-full h-full object-contain animate-float"
                fallbackIcon="auto_stories"
              />
            </div>

            {/* Personalized Educational Greeting */}
            <section className="animate-fade-up animate-delay-2 flex flex-col items-center text-center gap-gutter-sm max-w-[360px]">
              <h1 className="font-headline text-display-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance">
                مرحباً بك! كيف يمكنني مساعدتك في دراستك اليوم؟
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                اسألني عن دروسك، وسأساعدك على فهمها بالاعتماد على كتابك المدرسي.
              </p>
            </section>

            {/* Four Compact Suggested Actions */}
            <section
              aria-label="إجراءات مقترحة"
              className="animate-fade-up animate-delay-3 w-full grid grid-cols-2 gap-gutter-sm pt-gutter-sm"
            >
              {activeBook.suggestedPrompts.map((action) => (
                <button
                  key={action.label}
                  type="button"
                  onClick={() => sendPrompt(action.prompt)}
                  className="flex items-center justify-center gap-gutter-xs bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface px-gutter-sm py-gutter-sm min-h-12 rounded-md font-label text-label-md shadow-sm hover:border-light-primary/50 dark:hover:border-dark-primary/60 hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-all duration-state-change active:scale-[0.98]"
                >
                  <span
                    className="material-symbols-outlined text-[18px] text-light-primary dark:text-dark-primary shrink-0"
                    aria-hidden="true"
                  >
                    {action.icon}
                  </span>
                  <span className="truncate">{action.label}</span>
                </button>
              ))}
            </section>
          </main>

          {/* Persistent Bottom Message Composer */}
          <footer className="px-page-margin pb-gutter-md pt-gutter-sm bg-light-background dark:bg-dark-background border-t border-light-outline-variant/70 dark:border-dark-outline-variant">
            <MessageComposer
              value={composerText}
              onChange={setComposerText}
              onSubmit={() => sendPrompt(composerText)}
              onStop={handleStopGeneration}
              isGenerating={isGenerating}
            />
          </footer>
        </div>
      ) : (
        /* Dual-Pane Responsive Workspace: Single Column on Mobile, 7+5 Split on Tablet/Desktop */
        <div className="flex-1 grid grid-cols-1 md:grid-cols-12 min-h-[calc(100vh-56px)]">
          {/* Right Pane in RTL: Conversation */}
          <section
            aria-label="المحادثة"
            className="md:col-span-7 flex flex-col justify-between md:border-l border-light-outline-variant/70 dark:border-dark-outline-variant bg-light-background dark:bg-dark-background min-h-[calc(100vh-56px)]"
          >
            <div
              ref={chatScrollRef}
              className="flex-1 px-page-margin md:px-gutter-lg py-gutter-lg flex flex-col gap-gutter-lg overflow-y-auto thin-scroll max-h-[calc(100vh-146px)]"
            >
              {activeConversation?.messages.map((msg) => {
                if (msg.role === 'user') {
                  return (
                    <div key={msg.id} className="animate-fade-up flex justify-start">
                      <div className="max-w-[85%] md:max-w-[80%] bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-primary-container px-gutter-md py-gutter-sm rounded-lg rounded-tr-sm shadow-sm">
                        <p className="font-body text-body-md text-pretty">{msg.text}</p>
                      </div>
                    </div>
                  );
                }

                if (msg.status === 'error') {
                  return (
                    <section
                      key={msg.id}
                      aria-live="polite"
                      className="animate-fade-up bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md flex items-center gap-gutter-md shadow-sm"
                    >
                      <div className="w-16 h-16 rounded-md bg-light-surface shrink-0 flex items-center justify-center p-1 overflow-hidden">
                        <SafeImage
                          src={MASCOT_ASSETS.sad}
                          alt="عذراً، حدث خطأ ما"
                          className="w-full h-full object-contain"
                          fallbackIcon="error_outline"
                        />
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col gap-gutter-xs">
                        <h3 className="font-title text-title-md text-light-error dark:text-dark-error">
                          عذراً، حدث خطأ ما
                        </h3>
                        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                          {msg.errorMessage || 'لم نتمكن من إكمال طلبك. حاول مرة أخرى.'}
                        </p>
                        {msg.retryPrompt && (
                          <div className="pt-gutter-xs">
                            <button
                              type="button"
                              onClick={() => sendPrompt(msg.retryPrompt!, { retryMsgId: msg.id })}
                              className="inline-flex items-center gap-gutter-xs bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary px-gutter-md py-gutter-xs min-h-[36px] rounded-md font-label text-label-md shadow-sm hover:bg-deep-forest dark:hover:opacity-90 transition-all duration-state-change active:scale-[0.98]"
                            >
                              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                                refresh
                              </span>
                              <span>إعادة المحاولة</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </section>
                  );
                }

                const isStreamingMsg = msg.status === 'streaming';
                return (
                  <article key={msg.id} className="animate-fade-up flex flex-col gap-gutter-md">
                    <div className="flex items-center gap-gutter-sm">
                      <div
                        className={`w-8 h-8 shrink-0 flex items-center justify-center overflow-hidden ${
                          theme === 'dark'
                            ? 'rounded-full border border-dark-secondary bg-light-surface p-0.5'
                            : 'bg-light-surface'
                        }`}
                      >
                        <SafeImage
                          src={isStreamingMsg ? MASCOT_ASSETS.loading : MASCOT_ASSETS.reading}
                          alt="مساعد الكتاب"
                          className="w-full h-full object-contain"
                          fallbackIcon="auto_stories"
                        />
                      </div>
                      <span className="font-label text-label-md text-light-primary dark:text-dark-primary">
                        مساعد الكتاب
                      </span>
                      {isStreamingMsg && (
                        <span className="font-label text-label-sm text-light-primary dark:text-dark-secondary animate-pulse-soft">
                          جارٍ الكتابة...
                        </span>
                      )}
                      {msg.status === 'stopped' && (
                        <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          تم إيقاف الإجابة
                        </span>
                      )}
                    </div>

                    <ResponseContent
                      text={msg.text}
                      blocks={msg.blocks}
                      isStreaming={isStreamingMsg}
                    />

                    {/* Source Citations + Copy Action */}
                    {!isStreamingMsg && (
                      <div className="flex items-center justify-between gap-gutter-sm pt-gutter-xs flex-wrap">
                        <div className="flex flex-wrap items-center gap-gutter-xs">
                          {(msg.citations || []).map((pageNum) => {
                            const isOpenOnDesktop = pageNum === activePage;
                            return (
                              <button
                                key={pageNum}
                                type="button"
                                onClick={() => handleOpenCitation(pageNum)}
                                className={`inline-flex items-center gap-gutter-xs border px-gutter-sm py-gutter-xs rounded font-label text-label-md shadow-sm transition-all duration-state-change active:scale-[0.98] ${
                                  isOpenOnDesktop
                                    ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container border-light-primary dark:border-dark-primary'
                                    : 'bg-light-surface-container-low dark:bg-dark-surface-container text-light-primary dark:text-dark-secondary border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-primary-container dark:hover:bg-dark-primary-container'
                                }`}
                              >
                                <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                                  menu_book
                                </span>
                                <span className="tabular-nums">
                                  صفحة {toArabicDigits(pageNum)}
                                  <span className="hidden md:inline">
                                    {isOpenOnDesktop ? ' (مفتوحة)' : ''}
                                  </span>
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        <button
                          type="button"
                          onClick={() => handleCopyMessage(msg)}
                          aria-label="نسخ الإجابة"
                          className="inline-flex items-center gap-gutter-xs text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container px-gutter-sm py-gutter-xs rounded font-label text-label-sm transition-colors duration-state-change active:scale-95"
                        >
                          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                            {copiedId === msg.id ? 'check' : 'content_copy'}
                          </span>
                          <span>{copiedId === msg.id ? 'تم النسخ' : 'نسخ'}</span>
                        </button>
                      </div>
                    )}

                    {/* Contextual Follow-up Suggestions */}
                    {!isStreamingMsg && msg.followUps && msg.followUps.length > 0 && (
                      <div className="flex flex-col gap-gutter-xs pt-gutter-sm border-t border-light-outline-variant/70 dark:border-dark-outline-variant">
                        <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          أسئلة متابعة مقترحة
                        </span>
                        <div className="flex flex-wrap gap-gutter-xs">
                          {msg.followUps.map((fq) => (
                            <button
                              key={fq}
                              type="button"
                              onClick={() => sendPrompt(fq)}
                              className="bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface px-gutter-md py-gutter-xs rounded-full font-label text-label-md shadow-sm hover:border-light-primary/50 dark:hover:border-dark-primary/60 hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-all duration-state-change active:scale-[0.98]"
                            >
                              {fq}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}

              {/* Agentic Activity Steps while searching/reading before first token */}
              {isGenerating && activityStage && <ActivitySteps stage={activityStage} />}
            </div>

            {/* Composer */}
            <footer className="px-page-margin md:px-gutter-lg pb-gutter-md pt-gutter-sm bg-light-background dark:bg-dark-background border-t border-light-outline-variant/70 dark:border-dark-outline-variant shrink-0">
              <MessageComposer
                value={composerText}
                onChange={setComposerText}
                onSubmit={() => sendPrompt(composerText)}
                onStop={handleStopGeneration}
                isGenerating={isGenerating}
              />
            </footer>
          </section>

          {/* Left Pane in RTL: Textbook Source Viewer (Tablet/Desktop) */}
          <TabletSourcePane
            book={activeBook}
            page={activePage}
            onChangePage={setActivePage}
            onExpand={() => setReaderOpen(true)}
            onAskAboutPage={handleAskAboutPage}
          />
        </div>
      )}

      {/* Sheets & Fullscreen Overlays */}
      <TextbookPickerSheet
        open={pickerOpen}
        activeBookId={activeBook.id}
        onSelect={handleSelectBook}
        onClose={() => setPickerOpen(false)}
      />

      <ReferenceViewerSheet
        open={refSheetOpen}
        book={activeBook}
        page={activePage}
        onChangePage={setActivePage}
        onExpand={() => {
          setRefSheetOpen(false);
          setReaderOpen(true);
        }}
        onClose={() => setRefSheetOpen(false)}
      />

      <FullscreenReader
        open={readerOpen}
        book={activeBook}
        page={activePage}
        onChangePage={setActivePage}
        onAskAboutPage={handleAskAboutPage}
        onClose={() => setReaderOpen(false)}
      />
    </div>
  );
}
