export type ThemeMode = 'light' | 'dark';

export type AppView = 'welcome' | 'chat' | 'history' | 'offline' | 'maintenance';

export type ActivityStage = 'searching' | 'reading' | 'writing';

export interface TextbookPageExcerpt {
  page: number;
  chapterTitle: string;
  sectionTitle: string;
  highlightTopPercent: number;
  highlightHeightPercent: number;
  highlightedText: string;
  paragraphs: string[];
  equation?: string;
  figureCaption?: string;
}

export interface Textbook {
  id: string;
  title: string;
  shortTitle: string;
  grade: string;
  term: string;
  unitLabel: string;
  totalPages: number;
  coverUrl: string;
  accentLabel: string;
  suggestedPrompts: {
    icon: string;
    label: string;
    prompt: string;
  }[];
  defaultPage: number;
  relatedPages: number[];
  pageExcerpts: Record<number, TextbookPageExcerpt>;
}

export interface StructuredTable {
  headers: string[];
  rows: string[][];
}

export interface AssistantBlock {
  type: 'paragraph' | 'heading' | 'ordered-list' | 'equation' | 'table';
  text?: string;
  items?: { title?: string; body: string; equation?: string }[];
  table?: StructuredTable;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  /** Optional pre-structured rich blocks for seeded textbook responses */
  blocks?: AssistantBlock[];
  citations?: number[];
  followUps?: string[];
  createdAt: string;
  status?: 'done' | 'streaming' | 'stopped' | 'error';
  errorMessage?: string;
  retryPrompt?: string;
}

export interface Conversation {
  id: string;
  title: string;
  bookId: string;
  updatedAtLabel: string;
  group: 'today' | 'yesterday' | 'earlier';
  messages: ChatMessage[];
  activePage?: number;
}
