import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  Clock,
  Copy,
  GraduationCap,
  RotateCcw,
  Unlock,
} from 'lucide-react';
import { TASKS } from '../data/content';
import type { AppState, ChatId, ReviewState, TabId, TaskId } from '../types';
import { buildReport, formatTimer } from '../utils/storage';

interface TasksViewProps {
  state: AppState;
  onNameChange: (name: string) => void;
  onOpenTask: (tab: TabId, chat?: ChatId) => void;
  onOpenWiki: () => void;
  onSetReview: (id: TaskId, review: ReviewState) => void;
  onUnlockTask: (id: TaskId) => void;
  onToggleTranscript: (show: boolean) => void;
  onUnlockAll: () => void;
  onResetTimer: () => void;
  onResetAll: () => void;
  onCloseTeacher: () => void;
}

export function TasksView({
  state,
  onNameChange,
  onOpenTask,
  onOpenWiki,
  onSetReview,
  onUnlockTask,
  onToggleTranscript,
  onUnlockAll,
  onResetTimer,
  onResetAll,
  onCloseTeacher,
}: TasksViewProps) {
  const [copied, setCopied] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const reportText = buildReport(state);
  const doneCount = TASKS.filter((t) => Boolean(state.done[t.id])).length;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(reportText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  const renderStatusText = (id: TaskId) => {
    const rev = state.review[id];
    if (rev === 'ok') {
      return (
        <span className="text-[12.5px] font-semibold text-emerald-700 dark:text-emerald-400">
          ✓ Aceptada por el profesor
        </span>
      );
    }
    if (rev === 'fix') {
      return (
        <span className="text-[12.5px] font-semibold text-[#b4361d] dark:text-[#f89b89]">
          ! Por corregir
        </span>
      );
    }
    if (state.done[id]) {
      return (
        <span className="text-[12.5px] font-semibold text-[#0f6f7a] dark:text-sky-400">
          Entregada · {state.done[id]}
        </span>
      );
    }
    if (id === 'audio' && state.listens > 0) {
      return (
        <span className="text-[12.5px] font-medium text-slate-600 dark:text-slate-300 tabular-nums">
          Escuchado {state.listens}× (meta: 2×)
        </span>
      );
    }
    if (id === 'kuba' && state.kstep > 0) {
      return (
        <span className="text-[12.5px] font-medium text-slate-600 dark:text-slate-300 tabular-nums">
          Respuestas aceptadas: {state.kstep}/5
        </span>
      );
    }
    return (
      <span className="text-[12.5px] text-slate-500 dark:text-slate-400">
        Pendiente
      </span>
    );
  };

  return (
    <div lang="es" className="h-full overflow-y-auto bg-[#f7f8fa] dark:bg-[#14171c]">
      <div className="mx-auto max-w-[900px] px-4 sm:px-7 py-7 pb-16">
        <header className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="text-[12.5px] text-slate-500 dark:text-slate-400">
              Navidad en Madrid · mediación · B1+/B2
            </div>
            <h1 className="mt-1 text-[30px] sm:text-[34px] font-bold tracking-tight text-slate-900 dark:text-slate-100 leading-tight">
              Tareas de español
            </h1>
            <p className="mt-1.5 text-[14.5px] text-slate-600 dark:text-slate-300 max-w-[65ch]">
              Eres <b>Kasia</b>: pasas las vacaciones (27.12–3.01) en Madrid con tu amigo Kuba.
              Tu amiga Lucía te ha enviado un mensaje de voz muy largo. Puedes volver a cualquier
              pestaña (especialmente a la conversación con Lucía) en todo momento.
            </p>
          </div>
          <div className="flex flex-col items-end gap-1 text-[13px] font-mono tabular-nums shrink-0">
            <span className="font-semibold text-[#0f6f7a] dark:text-sky-400">
              Completadas: {doneCount}/5
            </span>
            <span
              className={`inline-flex items-center gap-1 text-[12px] ${
                state.timerExpired
                  ? 'text-[#b4361d] dark:text-[#f89b89] font-semibold'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              {state.timerExpired
                ? 'Tiempo agotado'
                : `Tiempo restante: ${formatTimer(state.timerSecondsLeft)}`}
            </span>
          </div>
        </header>

        {/* Return-home deadline reminder */}
        <div className="mt-5 rounded-xl border border-amber-200/80 dark:border-amber-900/60 border-l-4 border-l-[#c88a04] bg-amber-50/70 dark:bg-amber-950/25 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-[13.5px] leading-relaxed text-amber-950 dark:text-amber-100">
            <b>Recuerda:</b> tienes que estar en casa <b>como máximo a las 22:00</b>, así que elige el{' '}
            <b>autobús o metro</b> más adecuado para llegar a tiempo.
          </p>
          <button
            onClick={() => onOpenTask('metro')}
            className="inline-flex items-center gap-1 text-[13px] font-semibold text-amber-900 dark:text-amber-200 hover:underline whitespace-nowrap shrink-0"
          >
            <span>Ver ruta y horarios</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Student First Name Only */}
        <div className="my-5 max-w-md">
          <label
            htmlFor="student-name"
            className="block text-[12.5px] font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
          >
            Nombre
          </label>
          <input
            id="student-name"
            type="text"
            autoComplete="given-name"
            disabled={state.timerExpired}
            value={state.name}
            onChange={(e) => onNameChange(e.target.value)}
            placeholder="Escribe solo tu nombre"
            className="w-full h-11 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1a1f27] px-3.5 text-[14.5px] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-[#0f6f7a] focus:outline-none disabled:opacity-60 disabled:cursor-not-allowed"
          />
        </div>

        {/* Task List */}
        <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#1a1f27] overflow-hidden">
          {TASKS.map((task, idx) => {
            const isDone = Boolean(state.done[task.id]);
            return (
              <div key={task.id} className="flex gap-4 p-5">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[14px] font-bold tabular-nums transition-colors ${
                    isDone
                      ? 'bg-[#0f6f7a] text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {isDone ? <Check className="h-4.5 w-4.5" /> : idx + 1}
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="text-[16px] font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                    {task.title}
                  </h3>
                  <p className="mt-1 text-[13.5px] text-slate-600 dark:text-slate-300 leading-relaxed">
                    {task.desc}
                  </p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-2">
                    {renderStatusText(task.id)}
                    <button
                      onClick={() => onOpenTask(task.tab, task.chat)}
                      className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#0f6f7a] dark:text-sky-400 hover:underline"
                    >
                      <span>{isDone ? 'Volver a abrir' : 'Abrir pestaña'}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {state.teacher && (
                    <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-2">
                      <button
                        onClick={() =>
                          onSetReview(
                            task.id,
                            state.review[task.id] === 'ok' ? undefined : 'ok'
                          )
                        }
                        className={`px-3 py-1 rounded-md border text-[12.5px] font-semibold transition-colors ${
                          state.review[task.id] === 'ok'
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        ✓ Aceptar
                      </button>
                      <button
                        onClick={() =>
                          onSetReview(
                            task.id,
                            state.review[task.id] === 'fix' ? undefined : 'fix'
                          )
                        }
                        className={`px-3 py-1 rounded-md border text-[12.5px] font-semibold transition-colors ${
                          state.review[task.id] === 'fix'
                            ? 'bg-[#c83e2b] border-[#c83e2b] text-white'
                            : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        Por corregir
                      </button>
                      {isDone && task.id !== 'audio' && (
                        <button
                          onClick={() => onUnlockTask(task.id)}
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-md border border-slate-200 dark:border-slate-700 text-[12.5px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                        >
                          <Unlock className="h-3 w-3" />
                          <span>Permitir editar</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Hint Card with Link to Enciclopedia Abierta */}
        <section className="mt-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#1a1f27] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-[#0f6f7a] dark:text-sky-400">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-[15.5px] font-semibold text-slate-900 dark:text-slate-100">
                Pista y ayuda cultural
              </h2>
              <p className="mt-0.5 text-[13.5px] text-slate-600 dark:text-slate-300 leading-relaxed max-w-[58ch]">
                ¿No entiendes alguna tradición mencionada en el audio (como <i>El Gordo</i>,{' '}
                <i>Santos Inocentes</i>, <i>preuvas</i> o el <i>roscón de Reyes</i>)? Consulta
                la enciclopedia en español y haz clic en cualquier fecha.
              </p>
            </div>
          </div>
          <button
            onClick={onOpenWiki}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 hover:bg-slate-100 dark:hover:bg-slate-800 text-[13.5px] font-semibold text-slate-800 dark:text-slate-100 whitespace-nowrap shrink-0 transition-colors"
          >
            <span>Abrir Enciclopedia Abierta</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </section>

        {/* Teacher Mode Panel */}
        {state.teacher && (
          <section className="mt-6 rounded-2xl bg-[#13353a] text-teal-50 p-6">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <GraduationCap className="h-5 w-5" />
                <h2 className="text-[17px] font-bold">Modo profesor</h2>
              </div>
              <button
                onClick={onCloseTeacher}
                className="text-[12.5px] font-semibold text-teal-200 hover:text-white underline"
              >
                Cerrar panel
              </button>
            </div>

            <label className="mt-4 flex items-center gap-2.5 text-[14px] cursor-pointer">
              <input
                type="checkbox"
                checked={state.showTr}
                onChange={(e) => onToggleTranscript(e.target.checked)}
                className="h-4 w-4 accent-teal-400 rounded"
              />
              <span>Mostrar la transcripción debajo del audio de Lucía</span>
            </label>

            <div className="mt-4 flex flex-wrap gap-2.5">
              <button
                onClick={onUnlockAll}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white text-[#13353a] text-[13px] font-semibold hover:bg-teal-50 transition-colors"
              >
                <Unlock className="h-3.5 w-3.5" />
                <span>Desbloquear todas las tareas</span>
              </button>
              <button
                onClick={onResetTimer}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white/15 text-white text-[13px] font-semibold hover:bg-white/25 transition-colors"
              >
                <Clock className="h-3.5 w-3.5" />
                <span>Reiniciar temporizador (40 min)</span>
              </button>
              <button
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white/15 text-white text-[13px] font-semibold hover:bg-white/25 transition-colors"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Borrar respuestas</span>
              </button>
            </div>
          </section>
        )}

        {/* Report Section */}
        <section className="mt-8">
          <div className="flex flex-wrap items-end justify-between gap-3 mb-3">
            <div>
              <h2 className="text-[20px] font-bold text-slate-900 dark:text-slate-100">
                Informe de tareas
              </h2>
              <p className="text-[13.5px] text-slate-600 dark:text-slate-300">
                Todas tus respuestas en un solo lugar: copia el informe y envíaselo a tu profesor.
              </p>
            </div>
            <button
              onClick={() => void handleCopy()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0f6f7a] hover:bg-[#0b5a63] text-white text-[13.5px] font-semibold transition-colors"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              <span>{copied ? 'Copiado' : 'Copiar informe'}</span>
            </button>
          </div>
          <pre className="whitespace-pre-wrap rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#1a1f27] p-5 font-mono text-[12.5px] leading-relaxed text-slate-800 dark:text-slate-200 overflow-x-auto">
            {reportText}
          </pre>
        </section>
      </div>

      {/* Confirm Reset Dialog */}
      {confirmReset && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setConfirmReset(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#1e2229] border border-slate-200 dark:border-slate-700 p-6 shadow-xl"
          >
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              ¿Borrar todas las respuestas?
            </h3>
            <p className="mt-2 text-[14px] text-slate-600 dark:text-slate-300">
              Esta acción no se puede deshacer. Se eliminarán los mensajes, el calendario y el
              progreso de las tareas.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                onClick={() => setConfirmReset(false)}
                className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-[13.5px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                Cancelar
              </button>
              <button
                onClick={() => {
                  setConfirmReset(false);
                  onResetAll();
                }}
                className="px-4 py-2 rounded-lg bg-[#c83e2b] hover:bg-[#ad3221] text-white text-[13.5px] font-semibold"
              >
                Borrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
