import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ClipboardList,
  Clock,
  GraduationCap,
  GripVertical,
  Lock,
  Moon,
  MoreVertical,
  RotateCcw,
  RotateCw,
  Sun,
} from 'lucide-react';
import type { AppState, BrowserTabMeta, TabId } from '../types';
import { WIKI_DAY_ARTICLES } from '../data/content';
import { formatTimer } from '../utils/storage';

interface BrowserChromeProps {
  state: AppState;
  canGoBack: boolean;
  canGoForward: boolean;
  completedCount: number;
  onSelectTab: (id: TabId) => void;
  onReorderTabs: (newOrder: TabId[]) => void;
  onResetTabOrder: () => void;
  onBack: () => void;
  onForward: () => void;
  onReload: () => void;
  onOpenTeacher: () => void;
  onOpenReport: () => void;
  onToggleTheme: () => void;
  children: React.ReactNode;
}

export const TAB_META: Record<TabId, BrowserTabMeta> = {
  tasks: {
    id: 'tasks',
    shortLabel: 'Tareas',
    urlHost: 'tareas.example',
    urlPath: () => '/navidad-madrid',
    title: () => 'Tareas de español',
    favBg: '#b47400',
    favGlyph: '✓',
  },
  chat: {
    id: 'chat',
    shortLabel: 'Charla',
    urlHost: 'charla.app',
    urlPath: (s) => `/chat/${s.chat}`,
    title: (s) =>
      `Charla – ${s.chat === 'lucia' ? 'Lucía' : s.chat === 'kuba' ? 'Kuba' : 'Mamá'}`,
    favBg: '#0f6f7a',
    favGlyph: 'C',
  },
  cal: {
    id: 'cal',
    shortLabel: 'Calendario',
    urlHost: 'calendario.es',
    urlPath: () => '/mes/2026-12',
    title: () => 'Calendario – diciembre 2026',
    favBg: '#2563eb',
    favGlyph: '31',
  },
  kuba: {
    id: 'kuba',
    shortLabel: 'Kuba',
    urlHost: 'charla.app',
    urlPath: () => '/chat/kuba',
    title: () => 'Kuba – mensaje',
    favBg: '#1d4ed8',
    favGlyph: 'K',
  },
  metro: {
    id: 'metro',
    shortLabel: 'Ruta Sol → Chamartín',
    urlHost: 'metromadrid.example',
    urlPath: () => '/ruta?origen=sol&destino=chamartin',
    title: () => 'Ruta Sol → Chamartín',
    favBg: '#db2777',
    favGlyph: 'M',
  },
  wiki: {
    id: 'wiki',
    shortLabel: 'Enciclopedia',
    urlHost: 'es.enciclopedia-abierta.org',
    urlPath: (s) =>
      s.wikiArticle === 'overview'
        ? '/wiki/Navidad_en_España'
        : `/wiki/${WIKI_DAY_ARTICLES[s.wikiArticle].dateLabel.replace(/\s+/g, '_')}`,
    title: (s) =>
      s.wikiArticle === 'overview'
        ? 'Navidad en España – Enciclopedia'
        : `${WIKI_DAY_ARTICLES[s.wikiArticle].shortDate} – Enciclopedia`,
    favBg: '#475569',
    favGlyph: 'E',
    subtle: true,
  },
};

export function BrowserChrome({
  state,
  canGoBack,
  canGoForward,
  completedCount,
  onSelectTab,
  onReorderTabs,
  onResetTabOrder,
  onBack,
  onForward,
  onReload,
  onOpenTeacher,
  onOpenReport,
  onToggleTheme,
  children,
}: BrowserChromeProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [draggedId, setDraggedId] = useState<TabId | null>(null);
  const [dropTarget, setDropTarget] = useState<{ id: TabId; side: 'before' | 'after' } | null>(
    null
  );
  const [isReloading, setIsReloading] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const handleReload = () => {
    setIsReloading(true);
    onReload();
    setTimeout(() => setIsReloading(false), 380);
  };

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, id: TabId) => {
    setDraggedId(id);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', id);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>, id: TabId) => {
    e.preventDefault();
    if (!draggedId || draggedId === id) {
      setDropTarget(null);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const side = e.clientX < rect.left + rect.width / 2 ? 'before' : 'after';
    setDropTarget({ id, side });
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, targetId: TabId) => {
    e.preventDefault();
    const sourceId = (e.dataTransfer.getData('text/plain') || draggedId) as TabId | null;
    if (!sourceId || sourceId === targetId) {
      setDraggedId(null);
      setDropTarget(null);
      return;
    }
    const next = state.tabOrder.filter((t) => t !== sourceId);
    const targetIdx = next.indexOf(targetId);
    const insertIdx = dropTarget?.side === 'after' ? targetIdx + 1 : targetIdx;
    next.splice(insertIdx, 0, sourceId);
    onReorderTabs(next);
    setDraggedId(null);
    setDropTarget(null);
  };

  const handleDragEnd = () => {
    setDraggedId(null);
    setDropTarget(null);
  };

  const activeMeta = TAB_META[state.tab];
  const chatUnread = (state.unread.lucia || 0) + (state.unread.mama || 0);
  const kubaUnread = state.unread.kuba || 0;
  const isLowTime = !state.timerExpired && state.timerSecondsLeft <= 300;

  return (
    <div className="fixed inset-0 flex flex-col bg-[#dfe3e8] dark:bg-[#111317] text-slate-900 dark:text-slate-100 select-none">
      {/* Tab Strip */}
      <div
        className="flex items-end gap-2 px-3 pt-2 bg-[#d5dae1] dark:bg-[#14171c] border-b border-slate-300/70 dark:border-slate-800/80 overflow-x-auto no-scrollbar"
        role="tablist"
        aria-label="Pestañas del navegador"
      >
        {/* Subtle Browser Window Dots */}
        <div className="hidden sm:flex items-center gap-1.5 pb-2.5 pr-2 shrink-0" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-slate-400/70 dark:bg-slate-600" />
          <span className="h-2.5 w-2.5 rounded-full bg-slate-400/70 dark:bg-slate-600" />
          <span className="h-2.5 w-2.5 rounded-full bg-slate-400/70 dark:bg-slate-600" />
        </div>

        {/* Reorderable Tabs */}
        <div className="flex flex-1 items-end gap-0.5 min-w-0">
          {state.tabOrder.map((tabId) => {
            const meta = TAB_META[tabId];
            const isActive = state.tab === tabId;
            const isDragged = draggedId === tabId;
            const showBefore = dropTarget?.id === tabId && dropTarget.side === 'before';
            const showAfter = dropTarget?.id === tabId && dropTarget.side === 'after';
            const hasUnread =
              (tabId === 'chat' && chatUnread > 0 && !isActive) ||
              (tabId === 'kuba' && kubaUnread > 0 && !isActive);

            return (
              <div
                key={tabId}
                draggable
                onDragStart={(e) => handleDragStart(e, tabId)}
                onDragOver={(e) => handleDragOver(e, tabId)}
                onDrop={(e) => handleDrop(e, tabId)}
                onDragEnd={handleDragEnd}
                className={`relative flex items-end shrink-0 transition-opacity duration-150 ${
                  meta.subtle ? 'ml-auto pl-2' : ''
                } ${isDragged ? 'opacity-40' : 'opacity-100'}`}
              >
                {showBefore && (
                  <span
                    className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-full bg-[#0f6f7a] dark:bg-sky-400 z-20"
                    aria-hidden="true"
                  />
                )}
                <button
                  role="tab"
                  aria-selected={isActive}
                  title={`${meta.title(state)} — arrastra para reordenar`}
                  onClick={() => onSelectTab(tabId)}
                  className={`group flex items-center gap-2 h-9 px-3 rounded-t-lg text-[13px] whitespace-nowrap shrink-0 cursor-grab active:cursor-grabbing transition-colors duration-150 ${
                    meta.subtle ? 'max-w-[155px]' : 'max-w-[215px]'
                  } ${
                    isActive
                      ? 'bg-[#f6f7f9] dark:bg-[#1e2229] text-slate-900 dark:text-slate-100 font-semibold shadow-[0_-1px_0_rgba(0,0,0,0.06)] dark:shadow-[0_-1px_0_rgba(255,255,255,0.06)]'
                      : meta.subtle
                        ? 'text-slate-500 dark:text-slate-400 opacity-75 hover:opacity-100 hover:bg-white/40 dark:hover:bg-white/5'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-white/45 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  <span
                    className="flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] text-[9.5px] font-bold text-white"
                    style={{ backgroundColor: meta.favBg }}
                    aria-hidden="true"
                  >
                    {meta.favGlyph}
                  </span>
                  <span className="truncate">{meta.title(state)}</span>
                  {hasUnread && (
                    <span
                      className="h-2 w-2 rounded-full bg-[#c83e2b] shrink-0"
                      aria-label="Nuevos mensajes"
                    />
                  )}
                  <GripVertical
                    className="h-3 w-3 shrink-0 opacity-0 group-hover:opacity-45 transition-opacity hidden md:block"
                    aria-hidden="true"
                  />
                </button>
                {showAfter && (
                  <span
                    className="absolute right-0 top-1.5 bottom-1.5 w-[3px] rounded-full bg-[#0f6f7a] dark:bg-sky-400 z-20"
                    aria-hidden="true"
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Address Bar / Toolbar */}
      <div className="flex items-center gap-2 px-3 py-1.5 bg-[#f6f7f9] dark:bg-[#1e2229] border-b border-slate-200 dark:border-slate-800 shrink-0">
        <div className="flex items-center gap-0.5 shrink-0">
          <button
            onClick={onBack}
            disabled={!canGoBack}
            aria-label="Atrás"
            className="flex h-8 w-8 items-center justify-center rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700/60 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <button
            onClick={onForward}
            disabled={!canGoForward}
            aria-label="Adelante"
            className="flex h-8 w-8 items-center justify-center rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700/60 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            onClick={handleReload}
            aria-label="Recargar"
            className="flex h-8 w-8 items-center justify-center rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700/60 transition-colors"
          >
            <RotateCw
              className={`h-3.5 w-3.5 transition-transform duration-300 ${
                isReloading ? 'rotate-360' : ''
              }`}
            />
          </button>
        </div>

        {/* Omnibox */}
        <div className="flex flex-1 items-center gap-2 h-8 px-3 rounded-lg bg-slate-200/65 dark:bg-[#13161b] border border-transparent focus-within:border-[#0f6f7a]/40 min-w-0">
          <Lock className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400 shrink-0" />
          <div className="truncate font-mono text-[12.5px] text-slate-500 dark:text-slate-400">
            <span>https://</span>
            <span className="text-slate-800 dark:text-slate-200 font-medium">
              {activeMeta.urlHost}
            </span>
            <span>{activeMeta.urlPath(state)}</span>
          </div>
        </div>

        {/* Countdown Timer (40:00) */}
        <div
          aria-live="polite"
          title={
            state.timerExpired
              ? 'Tiempo agotado: solo puedes enviar tus respuestas'
              : 'Tiempo restante'
          }
          className={`flex items-center gap-1.5 h-8 px-2.5 rounded-lg text-[13px] font-mono tabular-nums font-semibold whitespace-nowrap shrink-0 border ${
            state.timerExpired
              ? 'bg-red-50 dark:bg-red-950/50 border-red-200 dark:border-red-800 text-[#b4361d] dark:text-[#f89b89]'
              : isLowTime
                ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300'
                : 'bg-slate-200/60 dark:bg-[#13161b] border-transparent text-slate-700 dark:text-slate-200'
          }`}
        >
          <Clock className="h-3.5 w-3.5 shrink-0" />
          <span>{state.timerExpired ? '00:00' : formatTimer(state.timerSecondsLeft)}</span>
        </div>

        {/* Primary Action: Tasks Progress */}
        <button
          onClick={() => onSelectTab('tasks')}
          className="flex items-center gap-1.5 h-8 px-3.5 rounded-lg bg-[#0f6f7a] hover:bg-[#0b5a63] text-white text-[13px] font-semibold whitespace-nowrap shrink-0 transition-colors tabular-nums"
        >
          <Check className="h-3.5 w-3.5" />
          <span>Tareas {completedCount}/5</span>
        </button>

        {/* Browser Menu */}
        <div className="relative shrink-0" ref={menuRef}>
          <button
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Menú del navegador"
            aria-expanded={menuOpen}
            className="flex h-8 w-8 items-center justify-center rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700/60 transition-colors"
          >
            <MoreVertical className="h-4 w-4" />
          </button>

          {menuOpen && (
            <div
              role="menu"
              className="absolute right-0 top-10 z-50 w-60 rounded-xl bg-white dark:bg-[#1e2229] border border-slate-200 dark:border-slate-700 shadow-lg py-1.5"
            >
              <button
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenTeacher();
                }}
                className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-[13.5px] text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <GraduationCap className="h-4 w-4 text-slate-500" />
                <span>Modo profesor</span>
              </button>
              <button
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenReport();
                }}
                className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-[13.5px] text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <ClipboardList className="h-4 w-4 text-slate-500" />
                <span>Informe de tareas</span>
              </button>
              <div className="my-1 border-t border-slate-100 dark:border-slate-800" />
              <button
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  onToggleTheme();
                }}
                className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-[13.5px] text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                {state.theme === 'dark' ? (
                  <Sun className="h-4 w-4 text-slate-500" />
                ) : (
                  <Moon className="h-4 w-4 text-slate-500" />
                )}
                <span>{state.theme === 'dark' ? 'Tema claro' : 'Tema oscuro'}</span>
              </button>
              <button
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  onResetTabOrder();
                }}
                className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-[13.5px] text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <RotateCcw className="h-4 w-4 text-slate-500" />
                <span>Restablecer orden de pestañas</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Timer Expired Global Notice */}
      {state.timerExpired && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 bg-[#fdeee9] dark:bg-[#3a1f1c] border-b border-[#e39b8b] dark:border-[#7a3a30] text-[13px] text-[#8f2814] dark:text-[#f8b0a2] shrink-0">
          <span>
            Tiempo agotado (40:00). La edición está cerrada: ya solo puedes revisar tus pestañas, enviar borradores pendientes y copiar el informe.
          </span>
          <button
            onClick={() => onSelectTab('tasks')}
            className="font-semibold underline whitespace-nowrap"
          >
            Ir al informe
          </button>
        </div>
      )}

      {/* Active Viewport */}
      <main className="relative flex-1 min-h-0 overflow-hidden bg-white dark:bg-[#14171c] select-text">
        {children}
      </main>
    </div>
  );
}
