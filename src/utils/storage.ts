import {
  CAL_TYPES,
  DEFAULT_TAB_ORDER,
  KUBA_QUESTIONS,
  MAMA_ASK,
  MAMA_PLAN,
  TASKS,
} from '../data/content';
import type { AppState } from '../types';

export const STORAGE_KEY = 'navidad-madrid-browser-v3';
export const INITIAL_TIMER_SECONDS = 40 * 60;

export function countWords(text: string): number {
  return (text.trim().match(/\S+/g) || []).length;
}

export function formatTimer(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function timeNow(): string {
  return new Date().toLocaleTimeString('es-ES', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function stampNow(): string {
  return new Date().toLocaleString('es-ES', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function makeId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function createFreshState(): AppState {
  return {
    name: '',
    listens: 0,
    heard: false,
    lucia: [
      {
        id: 'lucia-voice-1',
        f: 'in',
        voice: true,
        x: '',
        t: '21:14',
        d: 'lunes, 21 de diciembre',
      },
    ],
    kuba: [
      {
        id: 'kuba-q-0',
        f: 'in',
        x: KUBA_QUESTIONS[0],
        t: '10:02',
        d: 'hoy',
      },
    ],
    mama: [
      {
        id: 'mama-1',
        f: 'in',
        x: MAMA_PLAN,
        t: '09:15',
        d: 'hoy',
      },
      {
        id: 'mama-2',
        f: 'in',
        x: MAMA_ASK,
        t: '09:16',
      },
    ],
    kstep: 0,
    cal: {},
    done: {},
    review: {},
    drafts: { lucia: '', kuba: '', mama: '' },
    unread: { lucia: 1, kuba: 1, mama: 2 },
    tab: 'tasks',
    chat: 'lucia',
    tabOrder: [...DEFAULT_TAB_ORDER],
    wikiArticle: 'overview',
    openWikiTabs: ['overview'],
    teacher: false,
    showTr: false,
    theme: 'light',
    timerSecondsLeft: INITIAL_TIMER_SECONDS,
    timerExpired: false,
  };
}

export function loadState(): AppState {
  const base = createFreshState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<AppState> | null;
    if (!parsed || typeof parsed !== 'object') return base;

    const validTabs = new Set(DEFAULT_TAB_ORDER);
    const tabOrder =
      Array.isArray(parsed.tabOrder) &&
      DEFAULT_TAB_ORDER.every((id) => parsed.tabOrder!.includes(id))
        ? parsed.tabOrder.filter((id) => validTabs.has(id))
        : [...DEFAULT_TAB_ORDER];

    const validChats = new Set(['lucia', 'kuba', 'mama']);
    const safeTab = parsed.tab && validTabs.has(parsed.tab) ? parsed.tab : base.tab;
    const safeChat =
      parsed.chat && validChats.has(parsed.chat) ? parsed.chat : base.chat;

    const timerSecondsLeft =
      typeof parsed.timerSecondsLeft === 'number' && Number.isFinite(parsed.timerSecondsLeft)
        ? Math.max(0, Math.min(INITIAL_TIMER_SECONDS, Math.floor(parsed.timerSecondsLeft)))
        : INITIAL_TIMER_SECONDS;

    return {
      ...base,
      ...parsed,
      tab: safeTab,
      chat: safeChat,
      tabOrder,
      lucia:
        Array.isArray(parsed.lucia) && parsed.lucia.length > 0
          ? parsed.lucia
          : base.lucia,
      kuba:
        Array.isArray(parsed.kuba) && parsed.kuba.length > 0
          ? parsed.kuba.map((m) =>
              m && m.f === 'in' && typeof m.x === 'string'
                ? { ...m, x: m.x.replace(/mama Kasi/gi, 'Twoja mama') }
                : m
            )
          : base.kuba,
      mama:
        Array.isArray(parsed.mama) && parsed.mama.length > 0
          ? parsed.mama
          : base.mama,
      cal:
        parsed.cal && typeof parsed.cal === 'object' && !Array.isArray(parsed.cal)
          ? parsed.cal
          : {},
      kstep:
        typeof parsed.kstep === 'number' && Number.isFinite(parsed.kstep)
          ? Math.max(0, Math.min(5, parsed.kstep))
          : 0,
      listens:
        typeof parsed.listens === 'number' && Number.isFinite(parsed.listens)
          ? Math.max(0, parsed.listens)
          : 0,
      drafts: { ...base.drafts, ...(parsed.drafts || {}) },
      unread: { ...base.unread, ...(parsed.unread || {}) },
      done: { ...(parsed.done || {}) },
      review: { ...(parsed.review || {}) },
      openWikiTabs:
        Array.isArray(parsed.openWikiTabs) && parsed.openWikiTabs.length > 0
          ? parsed.openWikiTabs
          : ['overview'],
      wikiArticle: parsed.wikiArticle || 'overview',
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      timerSecondsLeft,
      timerExpired: Boolean(parsed.timerExpired) || timerSecondsLeft <= 0,
    };
  } catch {
    return base;
  }
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

export function buildReport(state: AppState): string {
  const lines: string[] = [];
  lines.push('NAVIDAD EN MADRID – Informe de tareas');
  lines.push(`Estudiante: ${state.name.trim() || '(sin nombre)'}`);
  lines.push(
    `Tiempo restante: ${formatTimer(state.timerSecondsLeft)}${
      state.timerExpired ? ' (tiempo agotado)' : ''
    }`
  );
  lines.push('');
  lines.push(
    `1. Audio de Lucía: ${state.listens}×${state.done.audio ? ' ✓' : ''}`
  );
  lines.push('');
  lines.push(
    `2. Mediación – chat con Kuba (PL)${
      state.done.kuba
        ? ` ✓ ${state.done.kuba}`
        : ` (paso ${Math.min(state.kstep, 5)}/5)`
    }`
  );
  state.kuba.forEach((m) => {
    const statusNote = m.status === 'rejected' ? ' [por corregir]' : '';
    lines.push(
      `${m.f === 'in' ? '   Kuba' : '   Estudiante'}${statusNote}: ${m.x.replace(/\n/g, ' ')}`
    );
  });
  lines.push('');
  lines.push(
    `3. Calendario${state.done.cal ? ` ✓ ${state.done.cal}` : ' (sin confirmar)'}`
  );
  const calKeys = Object.keys(state.cal).sort();
  if (calKeys.length === 0) {
    lines.push('   (sin entradas)');
  } else {
    calKeys.forEach((k) => {
      const desc = state.cal[k]
        .map((ev) => {
          const meta = CAL_TYPES.find((t) => t.k === ev.k);
          return `${meta?.label || ev.k}${ev.n ? ` – ${ev.n}` : ''}`;
        })
        .join('; ');
      lines.push(`   ${k}: ${desc}`);
    });
  }

  const mamaOut = state.mama
    .filter((m) => m.f === 'out')
    .map((m) => m.x)
    .join('\n\n');
  const luciaOut = state.lucia
    .filter((m) => m.f === 'out')
    .map((m) => m.x)
    .join('\n\n');

  lines.push('');
  lines.push(
    `4. Mensaje a mamá (PL)${
      state.done.mama
        ? ` ✓ ${state.done.mama} · ${countWords(mamaOut)} palabras`
        : ' (no enviado)'
    }`
  );
  lines.push(
    mamaOut || (state.drafts.mama ? `   [borrador] ${state.drafts.mama}` : '   —')
  );

  lines.push('');
  lines.push(
    `5. Respuesta a Lucía (ES)${
      state.done.lucia
        ? ` ✓ ${state.done.lucia} · ${countWords(luciaOut)} palabras`
        : ' (no enviada)'
    }`
  );
  lines.push(
    luciaOut || (state.drafts.lucia ? `   [borrador] ${state.drafts.lucia}` : '   —')
  );

  const reviewed = TASKS.filter((t) => state.review[t.id]).map(
    (t, idx) =>
      `${idx + 1}: ${state.review[t.id] === 'ok' ? 'aceptada' : 'por corregir'}`
  );
  if (reviewed.length > 0) {
    lines.push('');
    lines.push(`Evaluación del profesor – ${reviewed.join(', ')}`);
  }

  return lines.join('\n');
}
