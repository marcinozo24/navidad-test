import React, { useState } from 'react';
import {
  BookOpen,
  Calendar as CalendarIcon,
  Check,
  Lock,
  MessageCircle,
  Trash2,
} from 'lucide-react';
import { CAL_TYPES } from '../data/content';
import type { CalEvent, CalEventKey, WikiArticleId } from '../types';

interface CalendarViewProps {
  cal: Record<string, CalEvent[]>;
  doneStamp?: string;
  timerExpired: boolean;
  onSaveDay: (dateKey: string, events: CalEvent[]) => void;
  onConfirmCalendar: () => void;
  onOpenWikiArticle: (article: WikiArticleId) => void;
  onGoLucia: () => void;
}

const HOLIDAY_WIKI_MAP: Record<string, { label: string; wiki: Exclude<WikiArticleId, 'overview'> }> = {
  '2026-12-22': { label: 'Lotería', wiki: '22-dic' },
  '2026-12-24': { label: 'Nochebuena', wiki: '24-dic' },
  '2026-12-25': { label: 'Navidad', wiki: '25-dic' },
  '2026-12-28': { label: 'Inocentes', wiki: '28-dic' },
  '2026-12-30': { label: 'Preuvas', wiki: '30-dic' },
  '2026-12-31': { label: 'Nochevieja', wiki: '31-dic' },
  '2027-01-01': { label: 'Año Nuevo', wiki: '01-ene' },
  '2027-01-05': { label: 'Cabalgata', wiki: '05-ene' },
  '2027-01-06': { label: 'Reyes', wiki: '06-ene' },
};

const FESTIVOS = new Set(['2026-12-25', '2027-01-01', '2027-01-06']);
const DOW = ['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom'];

function toKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

export function CalendarView({
  cal,
  doneStamp,
  timerExpired,
  onSaveDay,
  onConfirmCalendar,
  onOpenWikiArticle,
  onGoLucia,
}: CalendarViewProps) {
  const [month, setMonth] = useState<11 | 0>(11);
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [draftSelection, setDraftSelection] = useState<Record<CalEventKey, { checked: boolean; note: string }>>({
    lu: { checked: false, note: '' },
    pr: { checked: false, note: '' },
    no: { checked: false, note: '' },
    ok: { checked: false, note: '' },
  });
  const [confirmOpen, setConfirmOpen] = useState(false);

  const isLocked = Boolean(doneStamp) || timerExpired;
  const year = month === 11 ? 2026 : 2027;
  const firstDay = new Date(year, month, 1);
  const startOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;

  const cells = Array.from({ length: totalCells }, (_, i) => {
    const d = new Date(year, month, 1 - startOffset + i);
    return { d, key: toKey(d), otherMonth: d.getMonth() !== month };
  });

  const totalEntries = Object.values(cal).reduce((acc, arr) => acc + arr.length, 0);

  const openEditor = (key: string) => {
    if (isLocked) return;
    const existing = cal[key] || [];
    const next = {
      lu: { checked: false, note: '' },
      pr: { checked: false, note: '' },
      no: { checked: false, note: '' },
      ok: { checked: false, note: '' },
    };
    existing.forEach((ev) => {
      next[ev.k] = { checked: true, note: ev.n };
    });
    setDraftSelection(next);
    setEditingKey(key);
  };

  const handleSaveDay = () => {
    if (!editingKey) return;
    const out: CalEvent[] = [];
    CAL_TYPES.forEach((t) => {
      const entry = draftSelection[t.k];
      if (entry.checked || entry.note.trim()) {
        out.push({ k: t.k, n: entry.note.trim() });
      }
    });
    onSaveDay(editingKey, out);
    setEditingKey(null);
  };

  const editingTitle = editingKey
    ? (() => {
        const [y, m, d] = editingKey.split('-').map(Number);
        return new Date(y, m - 1, d).toLocaleDateString('es-ES', {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        });
      })()
    : '';

  return (
    <div lang="es" className="h-full overflow-y-auto bg-white dark:bg-[#14171c]">
      <div className="mx-auto max-w-[1160px] px-4 sm:px-7 py-6 pb-14">
        {/* Header */}
        <header className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2 text-[12.5px] text-slate-500 dark:text-slate-400">
              <CalendarIcon className="h-3.5 w-3.5" />
              <span>Tarea 3</span>
              <span aria-hidden="true">·</span>
              <span>Planifica tu viaje del 27 dic al 3 ene</span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={onGoLucia}
                className="inline-flex items-center gap-1 font-semibold text-[#0f6f7a] dark:text-sky-400 hover:underline"
              >
                <MessageCircle className="h-3 w-3" />
                <span>Volver a Lucía</span>
              </button>
            </div>
            <h1 className="mt-1 text-[28px] sm:text-[32px] font-bold tracking-tight text-slate-900 dark:text-slate-100 leading-tight">
              {month === 11 ? 'Diciembre 2026' : 'Enero 2027'}
            </h1>
            <p className="mt-1 text-[14.5px] text-slate-600 dark:text-slate-300">
              Haz clic en un día para añadir la información del audio de Lucía y del plan de mamá.
            </p>
          </div>

          <div
            className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800/90"
            role="group"
            aria-label="Seleccionar mes"
          >
            <button
              onClick={() => setMonth(11)}
              aria-pressed={month === 11}
              className={`px-3.5 py-1.5 rounded-md text-[13.5px] font-semibold transition-colors whitespace-nowrap ${
                month === 11
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Diciembre
            </button>
            <button
              onClick={() => setMonth(0)}
              aria-pressed={month === 0}
              className={`px-3.5 py-1.5 rounded-md text-[13.5px] font-semibold transition-colors whitespace-nowrap ${
                month === 0
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Enero
            </button>
          </div>
        </header>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 py-3.5 text-[13px] text-slate-600 dark:text-slate-300">
          {CAL_TYPES.map((t) => (
            <span key={t.k} className="inline-flex items-center gap-1.5">
              <span
                className="flex h-4 w-4 items-center justify-center rounded-[4px] text-[9.5px] font-bold text-white"
                style={{ backgroundColor: t.color }}
                aria-hidden="true"
              >
                {t.symbol}
              </span>
              <span>{t.label}</span>
            </span>
          ))}
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-1.5 w-4 rounded-sm bg-[#c88a04]"
              aria-hidden="true"
            />
            <span>Estancia en Madrid (27 dic – 3 ene)</span>
          </span>
        </div>

        {/* Calendar Grid */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-[#171b21]">
          <div className="grid grid-cols-7 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#1c2128]">
            {DOW.map((day) => (
              <div
                key={day}
                className="px-2.5 py-2 text-[12px] font-semibold tracking-wide text-slate-500 dark:text-slate-400 text-center sm:text-left"
              >
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 divide-x divide-y divide-slate-200/80 dark:divide-slate-800/90">
            {cells.map(({ d, key, otherMonth }) => {
              const events = cal[key] || [];
              const inTrip = key >= '2026-12-27' && key <= '2027-01-03';
              const isFestivo = FESTIVOS.has(key);
              const wikiHint = HOLIDAY_WIKI_MAP[key];

              return (
                <div
                  key={key}
                  onClick={() => openEditor(key)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      openEditor(key);
                    }
                  }}
                  aria-label={`${d.getDate()} ${d.toLocaleDateString('es-ES', {
                    month: 'long',
                  })}${events.length ? `, ${events.length} notas` : ''}`}
                  className={`group relative min-h-[116px] p-2 flex flex-col gap-1 transition-colors ${
                    isLocked ? 'cursor-default' : 'cursor-pointer'
                  } ${
                    otherMonth
                      ? 'bg-slate-50/75 dark:bg-[#12151a] text-slate-400 dark:text-slate-600'
                      : isLocked
                        ? 'bg-white dark:bg-[#171b21]'
                        : 'bg-white dark:bg-[#171b21] hover:bg-slate-50 dark:hover:bg-[#1e232b]'
                  } ${inTrip ? 'shadow-[inset_0_-3px_0_#c88a04]' : ''}`}
                >
                  <div className="flex items-start justify-between gap-1">
                    <span
                      className={`inline-flex h-6 min-w-6 items-center justify-center rounded-full px-1 text-[13px] font-bold tabular-nums ${
                        isFestivo
                          ? 'text-[#c83e2b] dark:text-[#f88a7a]'
                          : otherMonth
                            ? 'text-slate-400 dark:text-slate-600'
                            : 'text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {d.getDate()}
                    </span>

                    {wikiHint && !otherMonth && (
                      <button
                        type="button"
                        title={`Ver artículo: ${wikiHint.label} (en español)`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenWikiArticle(wikiHint.wiki);
                        }}
                        className="opacity-70 group-hover:opacity-100 inline-flex items-center gap-0.5 text-[10.5px] font-medium text-slate-500 dark:text-slate-400 hover:text-[#0f6f7a] dark:hover:text-sky-400 transition-colors"
                      >
                        <BookOpen className="h-2.5 w-2.5" />
                        <span className="hidden lg:inline">{wikiHint.label}</span>
                      </button>
                    )}
                  </div>

                  <div className="flex flex-col gap-1 mt-0.5">
                    {events.map((ev, i) => {
                      const meta = CAL_TYPES.find((t) => t.k === ev.k)!;
                      return (
                        <div
                          key={`${ev.k}-${i}`}
                          className={`rounded-[5px] px-1.5 py-0.5 text-[11px] leading-snug font-medium break-words ${meta.bgSoft} ${meta.textSoft}`}
                        >
                          <span className="mr-1 opacity-80 font-bold" aria-hidden="true">
                            {meta.symbol}
                          </span>
                          <span>{ev.n || meta.short}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer Actions */}
        <footer className="mt-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-[13.5px] text-slate-600 dark:text-slate-300 tabular-nums">
            {doneStamp ? (
              <>
                <Lock className="h-4 w-4 text-[#0f6f7a] dark:text-sky-400" />
                <span>
                  Calendario confirmado ({doneStamp}) · entradas: {totalEntries}
                </span>
              </>
            ) : timerExpired ? (
              <>
                <Lock className="h-4 w-4 text-[#b4361d]" />
                <span>
                  Tiempo agotado · entradas: {totalEntries} (solo puedes confirmar)
                </span>
              </>
            ) : (
              <span>Entradas en el calendario: {totalEntries}</span>
            )}
          </div>

          <button
            onClick={() => setConfirmOpen(true)}
            disabled={Boolean(doneStamp) || totalEntries === 0}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0f6f7a] hover:bg-[#0b5a63] text-white text-[14px] font-semibold disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
          >
            <Check className="h-4 w-4" />
            <span>
              {doneStamp ? 'Calendario confirmado' : 'Confirmar calendario'}
            </span>
          </button>
        </footer>
      </div>

      {/* Day Editor Modal */}
      {editingKey && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setEditingKey(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#1e2229] border border-slate-200 dark:border-slate-700 p-6 shadow-xl"
          >
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-[19px] font-bold capitalize text-slate-900 dark:text-slate-100">
                {editingTitle}
              </h3>
              {HOLIDAY_WIKI_MAP[editingKey] && (
                <button
                  type="button"
                  onClick={() => {
                    const target = HOLIDAY_WIKI_MAP[editingKey].wiki;
                    setEditingKey(null);
                    onOpenWikiArticle(target);
                  }}
                  className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#0f6f7a] dark:text-sky-400 hover:underline whitespace-nowrap"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Ver en Enciclopedia</span>
                </button>
              )}
            </div>

            <div className="mt-4 flex flex-col gap-3">
              {CAL_TYPES.map((t) => {
                const entry = draftSelection[t.k];
                return (
                  <div key={t.k} className="flex flex-col gap-1.5">
                    <label className="flex items-center gap-2.5 cursor-pointer text-[14px] font-medium text-slate-800 dark:text-slate-200">
                      <input
                        type="checkbox"
                        checked={entry.checked}
                        onChange={(e) =>
                          setDraftSelection((prev) => ({
                            ...prev,
                            [t.k]: { ...prev[t.k], checked: e.target.checked },
                          }))
                        }
                        className="h-4 w-4 accent-[#0f6f7a] rounded"
                      />
                      <span
                        className="inline-flex h-4 w-4 items-center justify-center rounded-[4px] text-[9.5px] font-bold text-white shrink-0"
                        style={{ backgroundColor: t.color }}
                        aria-hidden="true"
                      >
                        {t.symbol}
                      </span>
                      <span>{t.label}</span>
                    </label>
                    <input
                      type="text"
                      value={entry.note}
                      onChange={(e) => {
                        const val = e.target.value;
                        setDraftSelection((prev) => ({
                          ...prev,
                          [t.k]: {
                            note: val,
                            checked: val.trim() ? true : prev[t.k].checked,
                          },
                        }));
                      }}
                      placeholder="Nota (hora, lugar, motivo…)"
                      className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#13161b] px-3 py-2 text-[13.5px] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-[#0f6f7a] focus:outline-none"
                    />
                  </div>
                );
              })}
            </div>

            <div className="mt-5 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  onSaveDay(editingKey, []);
                  setEditingKey(null);
                }}
                className="inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-500 hover:text-[#c83e2b] transition-colors"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Limpiar día</span>
              </button>
              <div className="flex gap-2">
                <button
                  onClick={() => setEditingKey(null)}
                  className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-[13.5px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleSaveDay}
                  className="px-4 py-2 rounded-lg bg-[#0f6f7a] hover:bg-[#0b5a63] text-white text-[13.5px] font-semibold transition-colors"
                >
                  Guardar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Calendar Lock */}
      {confirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setConfirmOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#1e2229] border border-slate-200 dark:border-slate-700 p-6 shadow-xl"
          >
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              ¿Confirmar el calendario?
            </h3>
            <p className="mt-2 text-[14px] text-slate-600 dark:text-slate-300 leading-relaxed">
              Después de confirmarlo no podrás editar las entradas (salvo que el profesor desbloquee las tareas).
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                onClick={() => setConfirmOpen(false)}
                className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-[13.5px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                Cancelar
              </button>
              <button
                onClick={() => {
                  setConfirmOpen(false);
                  onConfirmCalendar();
                }}
                className="px-4 py-2 rounded-lg bg-[#0f6f7a] hover:bg-[#0b5a63] text-white text-[13.5px] font-semibold"
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
