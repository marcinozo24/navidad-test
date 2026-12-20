import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCheck,
  MessageCircle,
  Send,
} from 'lucide-react';
import { CHAT_META, KUBA_QUESTIONS } from '../data/content';
import type { AppState, ChatId, ChatMessage } from '../types';
import { countWords } from '../utils/storage';
import { VoiceMessage } from './VoiceMessage';

interface ChatViewProps {
  state: AppState;
  focusedChat?: ChatId;
  activeChat: ChatId;
  typingChat: ChatId | null;
  onSelectChat: (id: ChatId) => void;
  onUpdateDraft: (id: ChatId, text: string) => void;
  onAudioFinished: () => void;
  onSendLucia: (text: string, mode: 'followup' | 'final') => Promise<void>;
  onSendKuba: (text: string) => Promise<void>;
  onSendMama: (text: string) => Promise<void>;
  onOpenWiki?: () => void;
  onGoLucia?: () => void;
}

export function ChatView({
  state,
  focusedChat,
  activeChat,
  typingChat,
  onSelectChat,
  onUpdateDraft,
  onAudioFinished,
  onSendLucia,
  onSendKuba,
  onSendMama,
  onOpenWiki,
  onGoLucia,
}: ChatViewProps) {
  const currentId = focusedChat ?? activeChat;
  const meta = CHAT_META[currentId];
  const messages = state[currentId];
  const draft = state.drafts[currentId] || '';
  const words = countWords(draft);

  const [mobileOpenConv, setMobileOpenConv] = useState(Boolean(focusedChat));
  const [luciaMode, setLuciaMode] = useState<'followup' | 'final'>('followup');
  const [confirmState, setConfirmState] = useState<{
    open: boolean;
    target: 'lucia' | 'mama';
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const endRef = useRef<HTMLDivElement>(null);
  const taRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, typingChat, currentId]);

  useEffect(() => {
    const el = taRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 168)}px`;
  }, [draft, currentId]);

  const isCompletedLock =
    (currentId === 'lucia' && Boolean(state.done.lucia) && luciaMode === 'final') ||
    (currentId === 'mama' && Boolean(state.done.mama)) ||
    (currentId === 'kuba' && state.kstep >= 5);

  // When time is up, students can no longer type/edit new text,
  // but may still click Send to submit an already written draft answer.
  const canSendExpiredDraft =
    state.timerExpired &&
    !isCompletedLock &&
    draft.trim().length > 0 &&
    ((currentId === 'lucia' && luciaMode === 'final') ||
      currentId === 'mama' ||
      currentId === 'kuba');

  const isInputDisabled = state.timerExpired || isCompletedLock;
  const showLockedBar = isCompletedLock || (state.timerExpired && !canSendExpiredDraft);

  const handleSubmit = async () => {
    const trimmed = draft.trim();
    if (!trimmed || submitting || isCompletedLock) return;

    if (currentId === 'kuba') {
      setSubmitting(true);
      try {
        await onSendKuba(trimmed);
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (currentId === 'lucia') {
      if (luciaMode === 'followup' && !state.timerExpired) {
        setSubmitting(true);
        try {
          await onSendLucia(trimmed, 'followup');
        } finally {
          setSubmitting(false);
        }
        return;
      }
      if (luciaMode === 'final') {
        setConfirmState({ open: true, target: 'lucia' });
      }
      return;
    }

    if (currentId === 'mama') {
      setConfirmState({ open: true, target: 'mama' });
    }
  };

  const handleConfirmSend = async () => {
    if (!confirmState) return;
    const target = confirmState.target;
    const trimmed = draft.trim();
    setConfirmState(null);
    if (!trimmed) return;
    setSubmitting(true);
    try {
      if (target === 'lucia') {
        await onSendLucia(trimmed, 'final');
      } else {
        await onSendMama(trimmed);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (
      e.key === 'Enter' &&
      !e.shiftKey &&
      !state.timerExpired &&
      (currentId === 'kuba' || (currentId === 'lucia' && luciaMode === 'followup'))
    ) {
      e.preventDefault();
      void handleSubmit();
    }
  };

  const previewText = (id: ChatId) => {
    const list = state[id];
    const last = list[list.length - 1];
    if (!last) return '';
    if (last.voice) return 'Mensaje de voz';
    return `${last.f === 'out' ? (id === 'lucia' ? 'Tú: ' : 'Ty: ') : ''}${last.x.split('\n')[0]}`;
  };

  const lim = currentId === 'lucia' ? [80, 120, 'palabras'] : [70, 100, 'słów'];
  const showWordWarn =
    confirmState &&
    (words < (confirmState.target === 'lucia' ? 80 : 70) ||
      words > (confirmState.target === 'lucia' ? 120 : 100));

  return (
    <div className="flex h-full w-full overflow-hidden bg-white dark:bg-[#14171c]">
      {/* Conversation Sidebar (hidden in dedicated Kuba tab) */}
      {!focusedChat && (
        <aside
          className={`w-full md:w-[300px] shrink-0 flex-col border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-[#171b21] ${
            mobileOpenConv ? 'hidden md:flex' : 'flex'
          }`}
        >
          <div className="flex items-center gap-2.5 px-4 py-3.5 border-b border-slate-200 dark:border-slate-800">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0f6f7a] text-white">
              <MessageCircle className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="text-[17px] font-bold tracking-tight text-slate-900 dark:text-slate-100 leading-none">
                Charla
              </h2>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto py-1">
            {(['lucia', 'kuba', 'mama'] as ChatId[]).map((id) => {
              const c = CHAT_META[id];
              const last = state[id][state[id].length - 1];
              const unread = state.unread[id] || 0;
              const isSelected = currentId === id;
              return (
                <button
                  key={id}
                  onClick={() => {
                    onSelectChat(id);
                    setMobileOpenConv(true);
                  }}
                  aria-current={isSelected}
                  className={`flex w-full items-center gap-3 px-4 py-3 text-left transition-colors ${
                    isSelected
                      ? 'bg-[#e6f3f5] dark:bg-[#153137]'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <span
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white font-bold text-[15px]"
                    style={{ backgroundColor: c.color }}
                  >
                    {c.initials}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-semibold text-[14.5px] text-slate-900 dark:text-slate-100 truncate">
                        {c.name}
                      </span>
                      <span className="text-[11.5px] text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                        {last?.t}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 mt-0.5">
                      <span className="text-[13px] text-slate-500 dark:text-slate-400 truncate">
                        {previewText(id)}
                      </span>
                      {unread > 0 && !isSelected && (
                        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#0f6f7a] px-1.5 text-[11px] font-bold text-white tabular-nums shrink-0">
                          {unread}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>
      )}

      {/* Active Conversation Panel */}
      <div
        className={`flex-1 flex-col min-w-0 chat-canvas ${
          !focusedChat && !mobileOpenConv ? 'hidden md:flex' : 'flex'
        }`}
      >
        {/* Chat Header */}
        <header className="flex items-center justify-between gap-3 px-4 py-2.5 bg-white dark:bg-[#171b21] border-b border-slate-200 dark:border-slate-800 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            {!focusedChat && (
              <button
                onClick={() => setMobileOpenConv(false)}
                aria-label={currentId === 'lucia' ? 'Volver a los chats' : 'Powrót do listy rozmów'}
                className="flex md:hidden h-9 w-9 items-center justify-center rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
              >
                <ArrowLeft className="h-4.5 w-4.5" />
              </button>
            )}
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white font-bold text-sm"
              style={{ backgroundColor: meta.color }}
            >
              {meta.initials}
            </span>
            <div className="min-w-0">
              <div className="text-[15px] font-bold text-slate-900 dark:text-slate-100 truncate">
                {meta.name}
              </div>
              <div className="text-[12.5px] text-slate-500 dark:text-slate-400 truncate">
                {currentId === 'kuba' && state.kstep < 5
                  ? `Krok ${state.kstep + 1} z 5 · sprawdza poprawność Twojej wiadomości`
                  : meta.status}
              </div>
            </div>
          </div>

          {currentId === 'lucia' && (
            <div
              className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 shrink-0"
              role="group"
              aria-label="Modo de mensaje a Lucía"
            >
              <button
                onClick={() => setLuciaMode('followup')}
                className={`px-2.5 py-1 text-[12px] font-semibold rounded-md whitespace-nowrap transition-colors ${
                  luciaMode === 'followup'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                }`}
              >
                Preguntar a Lucía
              </button>
              <button
                onClick={() => setLuciaMode('final')}
                className={`px-2.5 py-1 text-[12px] font-semibold rounded-md whitespace-nowrap transition-colors ${
                  luciaMode === 'final'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                }`}
              >
                Respuesta final
              </button>
            </div>
          )}

          {currentId === 'kuba' && (
            <div className="hidden sm:flex items-center gap-3 text-[12.5px] text-slate-500 dark:text-slate-400 shrink-0">
              <div className="flex items-center gap-1" aria-label={`Postęp: ${Math.min(state.kstep, 5)} z 5`}>
                {[0, 1, 2, 3, 4].map((idx) => (
                  <span
                    key={idx}
                    className={`h-1.5 w-6 rounded-full transition-colors ${
                      idx < state.kstep
                        ? 'bg-[#0f6f7a] dark:bg-sky-400'
                        : idx === state.kstep
                          ? 'bg-[#c88a04]'
                          : 'bg-slate-200 dark:bg-slate-700'
                    }`}
                  />
                ))}
              </div>
              <span className="font-mono tabular-nums">{Math.min(state.kstep, 5)}/5</span>
            </div>
          )}
        </header>

        {/* Subtle context strip for Kuba */}
        {currentId === 'kuba' && (
          <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-2 bg-white/85 dark:bg-[#1a1f27]/90 border-b border-slate-200/80 dark:border-slate-800 text-[12.5px] text-slate-600 dark:text-slate-300">
            <span>
              Kuba sprawdza, czy Twoja wersja zgadza się z nagraniem Lucíi i planem mamy. Błędne daty lub braki nie zostaną zaakceptowane.
            </span>
            <div className="flex items-center gap-4">
              {onGoLucia && (
                <button
                  onClick={onGoLucia}
                  className="font-semibold text-[#0f6f7a] dark:text-sky-400 hover:underline whitespace-nowrap"
                >
                  Wróć do Lucíi →
                </button>
              )}
              {onOpenWiki && (
                <button
                  onClick={onOpenWiki}
                  className="font-semibold text-slate-600 dark:text-slate-300 hover:underline whitespace-nowrap"
                >
                  Enciclopedia Abierta
                </button>
              )}
            </div>
          </div>
        )}

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-[7%] py-5 flex flex-col gap-2.5">
          {messages.map((m: ChatMessage, idx) => (
            <React.Fragment key={m.id}>
              {m.d && (
                <div className="self-center my-2 px-3 py-1 rounded-md bg-white/90 dark:bg-[#1e232b] border border-slate-200/70 dark:border-slate-700/60 text-[12px] text-slate-500 dark:text-slate-400">
                  {m.d}
                </div>
              )}

              {m.voice ? (
                <VoiceMessage
                  timestamp={m.t}
                  listens={state.listens}
                  showTranscript={state.showTr}
                  onFinished={onAudioFinished}
                />
              ) : (
                <div
                  lang={m.f === 'out' && currentId !== 'lucia' ? 'pl' : meta.lang}
                  className={`max-w-[min(80%,580px)] rounded-2xl px-3.5 py-2.5 text-[14.5px] leading-relaxed whitespace-pre-wrap break-words shadow-sm ${
                    m.f === 'out'
                      ? m.status === 'rejected'
                        ? 'self-end rounded-tr-sm bg-[#fdeee9] dark:bg-[#3a1f1c] border border-[#e39b8b] dark:border-[#7a3a30] text-slate-900 dark:text-slate-100'
                        : 'self-end rounded-tr-sm bg-[#d7f0f2] dark:bg-[#144046] border border-[#b5dfe3]/70 dark:border-[#1d5962] text-slate-900 dark:text-slate-100'
                      : m.status === 'error'
                        ? 'self-start rounded-tl-sm bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-red-900 dark:text-red-200'
                        : 'self-start rounded-tl-sm bg-white dark:bg-[#1f242c] border border-slate-200/80 dark:border-slate-700/70 text-slate-900 dark:text-slate-100'
                  }`}
                >
                  <div>{m.x}</div>
                  {m.status === 'rejected' && (
                    <div className="mt-2 flex items-start gap-1.5 text-[12px] font-medium text-[#9f2e18] dark:text-[#f8a899]">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                      <span>
                        Wersja niezaakceptowana{m.feedback ? ` — ${m.feedback}` : ' — popraw i wyślij ponownie.'}
                      </span>
                    </div>
                  )}
                  <div className="mt-1 flex items-center justify-end gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                    {m.isFinal && (
                      <span className="font-medium text-[#0f6f7a] dark:text-sky-400">
                        {currentId === 'lucia' ? 'Respuesta final' : 'Wiadomość końcowa'}
                      </span>
                    )}
                    <span>{m.t}</span>
                    {m.f === 'out' && (
                      <CheckCheck
                        className={`h-3.5 w-3.5 ${
                          m.status === 'rejected'
                            ? 'text-[#c83e2b]'
                            : 'text-[#0f6f7a] dark:text-sky-400'
                        }`}
                      />
                    )}
                  </div>
                </div>
              )}

              {m.voice && idx === 0 && messages.length === 1 && (
                <div className="self-center my-2 px-3 py-1 rounded-md bg-white/90 dark:bg-[#1e232b] border border-slate-200/70 dark:border-slate-700/60 text-[12px] text-slate-500 dark:text-slate-400">
                  hoy · Escucha el audio y pregúntale a Lucía si tienes alguna duda
                </div>
              )}
            </React.Fragment>
          ))}

          {typingChat === currentId && (
            <div
              className="self-start flex items-center gap-1.5 rounded-2xl rounded-tl-sm bg-white dark:bg-[#1f242c] border border-slate-200/80 dark:border-slate-700/70 px-4 py-3 shadow-sm"
              aria-label={currentId === 'lucia' ? 'Escribiendo' : 'Pisze odpowiedź'}
            >
              <span className="typing-dot h-2 w-2 rounded-full bg-slate-400 dark:bg-slate-500" />
              <span className="typing-dot h-2 w-2 rounded-full bg-slate-400 dark:bg-slate-500" />
              <span className="typing-dot h-2 w-2 rounded-full bg-slate-400 dark:bg-slate-500" />
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Composer or Locked Bar */}
        {showLockedBar ? (
          <div className="px-4 py-3.5 bg-white dark:bg-[#171b21] border-t border-slate-200 dark:border-slate-800 text-center text-[13.5px] font-medium text-slate-600 dark:text-slate-300">
            {currentId === 'lucia' && state.done.lucia && luciaMode === 'final'
              ? 'Respuesta final enviada (tarea 5 completada). Puedes volver a escuchar el audio o usar «Preguntar a Lucía» cuando quieras.'
              : currentId === 'lucia' && state.timerExpired
                ? 'Tiempo agotado (40:00). Puedes seguir escuchando el audio, pero ya no se admiten nuevos mensajes.'
                : currentId === 'mama' && state.done.mama
                  ? 'Wiadomość do mamy wysłana i zaakceptowana (zadanie 4 ukończone).'
                  : currentId === 'kuba' && state.kstep >= 5
                    ? 'Rozmowa z Kubą zakończona — wszystkie 5 odpowiedzi zostało zaakceptowanych.'
                    : 'Czas minął (40:00). Edycja jest zablokowana — przejdź do zakładki „Tareas de español”, aby wysłać raport.'}
          </div>
        ) : (
          <div className="bg-white dark:bg-[#171b21] border-t border-slate-200 dark:border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 pt-2 text-[12px] text-slate-500 dark:text-slate-400">
              <span>
                {canSendExpiredDraft
                  ? currentId === 'lucia'
                    ? 'Tiempo agotado: solo puedes enviar tu borrador actual.'
                    : 'Czas minął: możesz jeszcze tylko wysłać swój obecny szkic odpowiedzi.'
                  : currentId === 'lucia'
                    ? luciaMode === 'followup'
                      ? 'Hazle una pregunta a Lucía en español — responderá según su audio'
                      : 'Tarea 5 · en español · objetivo: 80–120 palabras'
                    : currentId === 'kuba'
                      ? `Zadanie 2 · pytanie ${Math.min(state.kstep + 1, 5)} z 5 · po polsku`
                      : 'Zadanie 4 · po polsku · cel: 70–100 słów'}
              </span>
              <span className="font-mono tabular-nums font-medium text-[#0f6f7a] dark:text-sky-400">
                {currentId === 'lucia'
                  ? luciaMode === 'final'
                    ? `${words} / 80–120 palabras`
                    : `${words} palabras`
                  : currentId === 'mama'
                    ? `${words} / 70–100 słów`
                    : `${words} słów`}
              </span>
            </div>

            <div className="flex items-end gap-2.5 px-3.5 py-2.5">
              <textarea
                ref={taRef}
                rows={1}
                disabled={isInputDisabled}
                lang={currentId === 'lucia' ? 'es' : 'pl'}
                value={draft}
                onChange={(e) => onUpdateDraft(currentId, e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={
                  currentId === 'lucia'
                    ? luciaMode === 'followup'
                      ? 'Ej.: ¿A qué hora salimos de Colón? ¿Qué son las preuvas?'
                      : 'Escribe tu respuesta final a Lucía (80–120 palabras)…'
                    : currentId === 'kuba'
                      ? `Odpowiedz na pytanie: ${KUBA_QUESTIONS[Math.min(state.kstep, 4)].split('\n').pop()}`
                      : 'Napisz wiadomość do mamy po polsku (gdzie, kiedy, z kim, co to za miejsca)…'
                }
                className="flex-1 resize-none min-h-[44px] max-h-[168px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#111419] px-3.5 py-2.5 text-[14.5px] leading-snug text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-[#0f6f7a] dark:focus:border-sky-400 focus:outline-none transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
              />
              <button
                onClick={() => void handleSubmit()}
                disabled={!draft.trim() || submitting}
                aria-label={currentId === 'lucia' ? 'Enviar mensaje' : 'Wyślij wiadomość'}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0f6f7a] hover:bg-[#0b5a63] text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <Send className="h-4.5 w-4.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Confirmation Dialog for Final Graded Submissions */}
      {confirmState && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setConfirmState(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#1e2229] border border-slate-200 dark:border-slate-700 p-6 shadow-xl"
          >
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              {confirmState.target === 'lucia'
                ? '¿Enviar la respuesta final a Lucía?'
                : 'Wysłać wiadomość do mamy?'}
            </h3>
            {showWordWarn && (
              <p className="mt-2.5 text-[13.5px] font-medium text-[#b4361d] dark:text-[#f89b89]">
                {confirmState.target === 'lucia'
                  ? `Tienes ${words} ${lim[2]} (objetivo: 80–120 palabras).`
                  : `Masz ${words} ${lim[2]} (zalecany zakres: 70–100 słów).`}
              </p>
            )}
            <p className="mt-2 text-[14px] text-slate-600 dark:text-slate-300 leading-relaxed">
              {confirmState.target === 'lucia'
                ? 'Después de enviarla se guardará como la tarea 5 y no podrás modificarla.'
                : 'Mama sprawdzi, czy wszystko jest jasno wytłumaczone po polsku. Jeśli czegoś zabraknie, poprosi Cię o doprecyzowanie.'}
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                onClick={() => setConfirmState(null)}
                className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-[13.5px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                {confirmState.target === 'lucia' ? 'Cancelar' : 'Anuluj'}
              </button>
              <button
                onClick={() => void handleConfirmSend()}
                className="px-4 py-2 rounded-lg bg-[#0f6f7a] hover:bg-[#0b5a63] text-white text-[13.5px] font-semibold transition-colors"
              >
                {confirmState.target === 'lucia' ? 'Enviar' : 'Wyślij'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
