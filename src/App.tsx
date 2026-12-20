import React, { useCallback, useEffect, useState } from 'react';
import { BrowserChrome } from './components/BrowserChrome';
import { CalendarView } from './components/CalendarView';
import { ChatView } from './components/ChatView';
import { MetroView } from './components/MetroView';
import { TasksView } from './components/TasksView';
import { WikipediaView } from './components/WikipediaView';
import { DEFAULT_TAB_ORDER, KUBA_QUESTIONS, TASKS } from './data/content';
import type {
  AppState,
  CalEvent,
  ChatId,
  ReviewState,
  TabId,
  TaskId,
  WikiArticleId,
} from './types';
import {
  INITIAL_TIMER_SECONDS,
  createFreshState,
  loadState,
  makeId,
  saveState,
  stampNow,
  timeNow,
} from './utils/storage';

export default function App() {
  const [state, setState] = useState<AppState>(() => loadState());
  const [history, setHistory] = useState<TabId[]>([state.tab]);
  const [historyIdx, setHistoryIdx] = useState(0);
  const [typingChat, setTypingChat] = useState<ChatId | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', state.theme === 'dark');
  }, [state.theme]);

  // 40-minute countdown timer
  useEffect(() => {
    if (state.timerExpired) return;
    const id = window.setInterval(() => {
      setState((prev) => {
        if (prev.timerExpired) return prev;
        const next = Math.max(0, prev.timerSecondsLeft - 1);
        return {
          ...prev,
          timerSecondsLeft: next,
          timerExpired: next === 0,
        };
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [state.timerExpired]);

  const navigateTab = useCallback(
    (id: TabId, opts?: { chat?: ChatId; pushHistory?: boolean }) => {
      const push = opts?.pushHistory ?? true;
      setState((prev) => {
        const nextChat = id === 'kuba' ? prev.chat : opts?.chat ?? prev.chat;
        const nextUnread = { ...prev.unread };
        if (id === 'kuba') nextUnread.kuba = 0;
        if (id === 'chat') nextUnread[nextChat] = 0;
        return {
          ...prev,
          tab: id,
          chat: nextChat,
          unread: nextUnread,
        };
      });

      if (push) {
        setHistory((prev) => {
          const base = prev.slice(0, historyIdx + 1);
          if (base[base.length - 1] === id) return base;
          return [...base, id];
        });
        setHistoryIdx((prev) => {
          if (history[prev] === id) return prev;
          return prev + 1;
        });
      }
    },
    [history, historyIdx]
  );

  const handleBack = () => {
    if (historyIdx <= 0) return;
    const nextIdx = historyIdx - 1;
    setHistoryIdx(nextIdx);
    navigateTab(history[nextIdx], { pushHistory: false });
  };

  const handleForward = () => {
    if (historyIdx >= history.length - 1) return;
    const nextIdx = historyIdx + 1;
    setHistoryIdx(nextIdx);
    navigateTab(history[nextIdx], { pushHistory: false });
  };

  const handleGoLucia = useCallback(() => {
    navigateTab('chat', { chat: 'lucia' });
  }, [navigateTab]);

  const handleSelectChat = (id: ChatId) => {
    setState((prev) => ({
      ...prev,
      chat: id,
      unread: { ...prev.unread, [id]: 0 },
    }));
  };

  const handleUpdateDraft = (id: ChatId, text: string) => {
    setState((prev) => {
      if (prev.timerExpired) return prev;
      return {
        ...prev,
        drafts: { ...prev.drafts, [id]: text },
      };
    });
  };

  const handleAudioFinished = () => {
    setState((prev) => {
      const listens = prev.listens + 1;
      const done =
        listens >= 2 && !prev.done.audio
          ? { ...prev.done, audio: stampNow() }
          : prev.done;
      return {
        ...prev,
        listens,
        heard: true,
        done,
      };
    });
  };

  const handleSendLucia = async (text: string, mode: 'followup' | 'final') => {
    const outMsgId = makeId();
    const outTime = timeNow();
    const historySnapshot = state.lucia;

    setState((prev) => ({
      ...prev,
      lucia: [
        ...prev.lucia,
        {
          id: outMsgId,
          f: 'out',
          x: text,
          t: outTime,
          isFinal: mode === 'final',
        },
      ],
      drafts: { ...prev.drafts, lucia: '' },
      done:
        mode === 'final' ? { ...prev.done, lucia: stampNow() } : prev.done,
    }));

    setTypingChat('lucia');
    try {
      const res = await fetch('/api/chat/lucia', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          mode,
          history: historySnapshot.filter((m) => !m.voice),
        }),
      });
      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) {
        throw new Error(data.error || 'No se pudo obtener la respuesta de Lucía.');
      }

      setState((prev) => ({
        ...prev,
        lucia: [
          ...prev.lucia,
          { id: makeId(), f: 'in', x: data.reply!, t: timeNow() },
        ],
        unread:
          prev.tab === 'chat' && prev.chat === 'lucia'
            ? prev.unread
            : { ...prev.unread, lucia: (prev.unread.lucia || 0) + 1 },
      }));
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Error de conexión con el servidor.';
      setState((prev) => ({
        ...prev,
        lucia: [
          ...prev.lucia,
          { id: makeId(), f: 'in', x: msg, t: timeNow(), status: 'error' },
        ],
      }));
    } finally {
      setTypingChat((curr) => (curr === 'lucia' ? null : curr));
    }
  };

  const handleSendKuba = async (text: string) => {
    const outMsgId = makeId();
    const currentStep = state.kstep;
    const historySnapshot = state.kuba;

    setState((prev) => ({
      ...prev,
      kuba: [
        ...prev.kuba,
        { id: outMsgId, f: 'out', x: text, t: timeNow() },
      ],
      drafts: { ...prev.drafts, kuba: '' },
    }));

    setTypingChat('kuba');
    try {
      const res = await fetch('/api/chat/kuba', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          step: currentStep,
          message: text,
          history: historySnapshot,
        }),
      });
      const data = (await res.json()) as {
        accepted?: boolean;
        reply?: string;
        feedback?: string;
        error?: string;
      };
      if (!res.ok || typeof data.accepted !== 'boolean' || !data.reply) {
        throw new Error(data.error || 'Nie udało się zweryfikować odpowiedzi u Kuby.');
      }

      if (data.accepted) {
        const nextStep = currentStep + 1;
        const nextQuestion = KUBA_QUESTIONS[nextStep];
        setState((prev) => ({
          ...prev,
          kstep: nextStep,
          done:
            nextStep >= 5 ? { ...prev.done, kuba: stampNow() } : prev.done,
          kuba: [
            ...prev.kuba.map((m) =>
              m.id === outMsgId ? { ...m, status: 'ok' as const } : m
            ),
            { id: makeId(), f: 'in', x: data.reply!, t: timeNow() },
          ],
        }));

        if (nextQuestion) {
          setTimeout(() => {
            setState((prev) => ({
              ...prev,
              kuba: [
                ...prev.kuba,
                { id: makeId(), f: 'in', x: nextQuestion, t: timeNow() },
              ],
              unread:
                prev.tab === 'kuba' || (prev.tab === 'chat' && prev.chat === 'kuba')
                  ? prev.unread
                  : { ...prev.unread, kuba: (prev.unread.kuba || 0) + 1 },
            }));
          }, 650);
        }
      } else {
        setState((prev) => ({
          ...prev,
          kuba: [
            ...prev.kuba.map((m) =>
              m.id === outMsgId
                ? {
                    ...m,
                    status: 'rejected' as const,
                    feedback: data.feedback || '',
                  }
                : m
            ),
            { id: makeId(), f: 'in', x: data.reply!, t: timeNow() },
          ],
          unread:
            prev.tab === 'kuba' || (prev.tab === 'chat' && prev.chat === 'kuba')
              ? prev.unread
              : { ...prev.unread, kuba: (prev.unread.kuba || 0) + 1 },
        }));
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Błąd połączenia z serwerem.';
      setState((prev) => ({
        ...prev,
        kuba: [
          ...prev.kuba,
          { id: makeId(), f: 'in', x: msg, t: timeNow(), status: 'error' },
        ],
      }));
    } finally {
      setTypingChat((curr) => (curr === 'kuba' ? null : curr));
    }
  };

  const handleSendMama = async (text: string) => {
    const outMsgId = makeId();
    setState((prev) => ({
      ...prev,
      mama: [
        ...prev.mama,
        { id: outMsgId, f: 'out', x: text, t: timeNow(), isFinal: true },
      ],
      drafts: { ...prev.drafts, mama: '' },
    }));

    setTypingChat('mama');
    try {
      const res = await fetch('/api/chat/mama', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text }),
      });
      const data = (await res.json()) as {
        accepted?: boolean;
        reply?: string;
        feedback?: string;
        error?: string;
      };
      if (!res.ok || !data.reply) {
        throw new Error(data.error || 'Nie udało się wysłać wiadomości do mamy.');
      }

      const accepted = Boolean(data.accepted);
      setState((prev) => ({
        ...prev,
        done: accepted ? { ...prev.done, mama: stampNow() } : prev.done,
        mama: [
          ...prev.mama.map((m) =>
            m.id === outMsgId
              ? {
                  ...m,
                  status: accepted ? ('ok' as const) : ('rejected' as const),
                  feedback: accepted ? undefined : data.feedback || '',
                }
              : m
          ),
          { id: makeId(), f: 'in', x: data.reply!, t: timeNow() },
        ],
      }));
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Błąd połączenia z serwerem.';
      setState((prev) => ({
        ...prev,
        mama: [
          ...prev.mama,
          { id: makeId(), f: 'in', x: msg, t: timeNow(), status: 'error' },
        ],
      }));
    } finally {
      setTypingChat((curr) => (curr === 'mama' ? null : curr));
    }
  };

  const handleSaveCalendarDay = (dateKey: string, events: CalEvent[]) => {
    setState((prev) => {
      if (prev.timerExpired) return prev;
      const nextCal = { ...prev.cal };
      if (events.length > 0) nextCal[dateKey] = events;
      else delete nextCal[dateKey];
      return { ...prev, cal: nextCal };
    });
  };

  const handleConfirmCalendar = () => {
    setState((prev) => ({
      ...prev,
      done: { ...prev.done, cal: stampNow() },
    }));
  };

  const handleOpenWikiArticle = (articleId: WikiArticleId) => {
    setState((prev) => ({
      ...prev,
      tab: 'wiki',
      wikiArticle: articleId,
      openWikiTabs: prev.openWikiTabs.includes(articleId)
        ? prev.openWikiTabs
        : [...prev.openWikiTabs, articleId],
    }));
    if (history[historyIdx] !== 'wiki') {
      setHistory((prev) => [...prev.slice(0, historyIdx + 1), 'wiki']);
      setHistoryIdx((prev) => prev + 1);
    }
  };

  const handleCloseWikiTab = (articleId: WikiArticleId) => {
    if (articleId === 'overview') return;
    setState((prev) => {
      const nextTabs = prev.openWikiTabs.filter((id) => id !== articleId);
      const nextActive =
        prev.wikiArticle === articleId
          ? nextTabs[nextTabs.length - 1] || 'overview'
          : prev.wikiArticle;
      return {
        ...prev,
        openWikiTabs: nextTabs,
        wikiArticle: nextActive,
      };
    });
  };

  const handleSetReview = (id: TaskId, review: ReviewState) => {
    setState((prev) => ({
      ...prev,
      review: { ...prev.review, [id]: review },
    }));
  };

  const handleUnlockTask = (id: TaskId) => {
    setState((prev) => {
      const nextDone = { ...prev.done };
      delete nextDone[id];
      return {
        ...prev,
        done: nextDone,
        kstep: id === 'kuba' ? Math.min(prev.kstep, 4) : prev.kstep,
      };
    });
  };

  const handleResetTimer = () => {
    setState((prev) => ({
      ...prev,
      timerSecondsLeft: INITIAL_TIMER_SECONDS,
      timerExpired: false,
    }));
  };

  const handleResetAll = () => {
    const keepTeacher = state.teacher;
    const keepTheme = state.theme;
    const fresh = createFreshState();
    fresh.teacher = keepTeacher;
    fresh.theme = keepTheme;
    fresh.tab = 'tasks';
    setState(fresh);
    setHistory(['tasks']);
    setHistoryIdx(0);
  };

  const completedCount = TASKS.filter((t) => Boolean(state.done[t.id])).length;

  return (
    <BrowserChrome
      state={state}
      canGoBack={historyIdx > 0}
      canGoForward={historyIdx < history.length - 1}
      completedCount={completedCount}
      onSelectTab={(id) => navigateTab(id)}
      onReorderTabs={(newOrder) =>
        setState((prev) => ({ ...prev, tabOrder: newOrder }))
      }
      onResetTabOrder={() =>
        setState((prev) => ({ ...prev, tabOrder: [...DEFAULT_TAB_ORDER] }))
      }
      onBack={handleBack}
      onForward={handleForward}
      onReload={() => setReloadKey((k) => k + 1)}
      onOpenTeacher={() => {
        setState((prev) => ({ ...prev, teacher: true }));
        navigateTab('tasks');
      }}
      onOpenReport={() => navigateTab('tasks')}
      onToggleTheme={() =>
        setState((prev) => ({
          ...prev,
          theme: prev.theme === 'dark' ? 'light' : 'dark',
        }))
      }
    >
      <div key={reloadKey} className="h-full w-full">
        {state.tab === 'tasks' && (
          <TasksView
            state={state}
            onNameChange={(name) =>
              setState((prev) => (prev.timerExpired ? prev : { ...prev, name }))
            }
            onOpenTask={(tab, chat) => navigateTab(tab, { chat })}
            onOpenWiki={() => handleOpenWikiArticle('overview')}
            onSetReview={handleSetReview}
            onUnlockTask={handleUnlockTask}
            onToggleTranscript={(show) =>
              setState((prev) => ({ ...prev, showTr: show }))
            }
            onUnlockAll={() =>
              setState((prev) => ({
                ...prev,
                done: {},
                kstep: Math.min(prev.kstep, 4),
              }))
            }
            onResetTimer={handleResetTimer}
            onResetAll={handleResetAll}
            onCloseTeacher={() =>
              setState((prev) => ({ ...prev, teacher: false }))
            }
          />
        )}

        {state.tab === 'chat' && (
          <ChatView
            state={state}
            activeChat={state.chat}
            typingChat={typingChat}
            onSelectChat={handleSelectChat}
            onUpdateDraft={handleUpdateDraft}
            onAudioFinished={handleAudioFinished}
            onSendLucia={handleSendLucia}
            onSendKuba={handleSendKuba}
            onSendMama={handleSendMama}
            onOpenWiki={() => handleOpenWikiArticle('overview')}
            onGoLucia={handleGoLucia}
          />
        )}

        {state.tab === 'kuba' && (
          <ChatView
            state={state}
            focusedChat="kuba"
            activeChat="kuba"
            typingChat={typingChat}
            onSelectChat={handleSelectChat}
            onUpdateDraft={handleUpdateDraft}
            onAudioFinished={handleAudioFinished}
            onSendLucia={handleSendLucia}
            onSendKuba={handleSendKuba}
            onSendMama={handleSendMama}
            onOpenWiki={() => handleOpenWikiArticle('overview')}
            onGoLucia={handleGoLucia}
          />
        )}

        {state.tab === 'cal' && (
          <CalendarView
            cal={state.cal}
            doneStamp={state.done.cal}
            timerExpired={state.timerExpired}
            onSaveDay={handleSaveCalendarDay}
            onConfirmCalendar={handleConfirmCalendar}
            onOpenWikiArticle={handleOpenWikiArticle}
            onGoLucia={handleGoLucia}
          />
        )}

        {state.tab === 'metro' && <MetroView />}

        {state.tab === 'wiki' && (
          <WikipediaView
            activeArticle={state.wikiArticle}
            openWikiTabs={state.openWikiTabs}
            onNavigate={handleOpenWikiArticle}
            onCloseTab={handleCloseWikiTab}
          />
        )}
      </div>
    </BrowserChrome>
  );
}
