export type TabId = 'chat' | 'cal' | 'kuba' | 'metro' | 'tasks' | 'wiki';

export type ChatId = 'lucia' | 'kuba' | 'mama';

export type WikiArticleId =
  | 'overview'
  | '22-dic'
  | '24-dic'
  | '25-dic'
  | '28-dic'
  | '30-dic'
  | '31-dic'
  | '01-ene'
  | '05-ene'
  | '06-ene';

export interface ChatMessage {
  id: string;
  f: 'in' | 'out';
  x: string;
  t: string;
  d?: string;
  voice?: boolean;
  status?: 'ok' | 'rejected' | 'error';
  feedback?: string;
  isFinal?: boolean;
}

export type CalEventKey = 'lu' | 'pr' | 'no' | 'ok';

export interface CalEvent {
  k: CalEventKey;
  n: string;
}

export type TaskId = 'audio' | 'kuba' | 'cal' | 'mama' | 'lucia';

export type ReviewState = 'ok' | 'fix' | undefined;

export interface AppState {
  name: string;
  listens: number;
  heard: boolean;
  lucia: ChatMessage[];
  kuba: ChatMessage[];
  mama: ChatMessage[];
  kstep: number;
  cal: Record<string, CalEvent[]>;
  done: Partial<Record<TaskId, string>>;
  review: Partial<Record<TaskId, ReviewState>>;
  drafts: Record<ChatId, string>;
  unread: Record<ChatId, number>;
  tab: TabId;
  chat: ChatId;
  tabOrder: TabId[];
  wikiArticle: WikiArticleId;
  openWikiTabs: WikiArticleId[];
  teacher: boolean;
  showTr: boolean;
  theme: 'light' | 'dark';
  timerSecondsLeft: number;
  timerExpired: boolean;
}

export interface BrowserTabMeta {
  id: TabId;
  shortLabel: string;
  urlHost: string;
  urlPath: (s: AppState) => string;
  title: (s: AppState) => string;
  favBg: string;
  favGlyph: string;
  subtle?: boolean;
}
