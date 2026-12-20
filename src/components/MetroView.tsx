import React, { useState } from 'react';
import { Clock, Footprints, MapPin, TrainFront } from 'lucide-react';

const LINE_1_STOPS = [
  'Sol',
  'Gran Vía',
  'Tribunal',
  'Bilbao',
  'Iglesia',
  'Ríos Rosas',
  'Cuatro Caminos',
  'Alvarado',
  'Estrecho',
  'Tetuán',
];

const LINE_10_STOPS = ['Tribunal', 'Alonso Martínez', 'Gregorio Marañón', 'Nuevos Ministerios', 'Chamartín'];

function subtractMinutes(hhmm: string, minutes: number): string {
  const [h, m] = hhmm.split(':').map(Number);
  const total = ((h * 60 + m - minutes) % 1440 + 1440) % 1440;
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(
    total % 60
  ).padStart(2, '0')}`;
}

export function MetroView() {
  const [arrivalTarget, setArrivalTarget] = useState<'21:30' | '22:00' | '22:30' | '00:00'>('22:00');
  const [hoveredStop, setHoveredStop] = useState<string | null>(null);

  const leaveTime = subtractMinutes(arrivalTarget, 30);

  return (
    <div lang="es" className="h-full overflow-y-auto bg-[#f5f7fa] dark:bg-[#14171c]">
      <div className="mx-auto max-w-[920px] px-4 sm:px-7 py-7 pb-14">
        <header className="mb-6">
          <div className="flex items-center gap-2 text-[12.5px] text-slate-500 dark:text-slate-400">
            <TrainFront className="h-3.5 w-3.5" />
            <span>Transporte urbano · Madrid</span>
            <span aria-hidden="true">·</span>
            <span>Ruta guardada</span>
          </div>
          <h1 className="mt-1 text-[28px] sm:text-[32px] font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Sol → Chamartín
          </h1>
          <p className="mt-1 text-[14.5px] text-slate-600 dark:text-slate-300">
            Conexión rápida en metro hasta casa de la tía Ewa.
          </p>
        </header>

        <div className="grid lg:grid-cols-[1.35fr_1fr] gap-5 items-stretch">
          {/* Route Breakdown Card */}
          <section className="rounded-2xl bg-white dark:bg-[#1a1f27] border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-baseline justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <div className="text-[12.5px] text-slate-500 dark:text-slate-400">
                    Duración estimada
                  </div>
                  <div className="text-[36px] font-bold tracking-tight text-slate-900 dark:text-slate-100 tabular-nums leading-tight">
                    25 min
                  </div>
                </div>
                <div className="text-right text-[13px] text-slate-600 dark:text-slate-300">
                  <div>
                    <span className="font-semibold">Origen:</span> Puerta del Sol
                  </div>
                  <div>
                    <span className="font-semibold">Destino:</span> Chamartín
                  </div>
                </div>
              </div>

              <div className="mt-5 space-y-4">
                <div className="flex items-start gap-3.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1d9bd7] text-white text-[13px] font-bold">
                    1
                  </span>
                  <div>
                    <div className="text-[14.5px] font-semibold text-slate-900 dark:text-slate-100">
                      Línea 1 · dirección Pinar de Chamartín
                    </div>
                    <div className="text-[13px] text-slate-500 dark:text-slate-400">
                      9 paradas · aprox. 16 min
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200">
                    <Footprints className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="text-[14.5px] font-semibold text-slate-900 dark:text-slate-100">
                      Transbordo a pie
                    </div>
                    <div className="text-[13px] text-slate-500 dark:text-slate-400">
                      4 min por el pasillo interior hacia la Línea 10
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#db2777] text-white text-[13px] font-bold">
                    10
                  </span>
                  <div>
                    <div className="text-[14.5px] font-semibold text-slate-900 dark:text-slate-100">
                      Línea 10 · dirección Hospital Infanta Sofía
                    </div>
                    <div className="text-[13px] text-slate-500 dark:text-slate-400">
                      2 paradas hasta Chamartín · aprox. 5 min
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive schematic SVG line map */}
            <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800">
              <div className="text-[12px] font-medium text-slate-500 dark:text-slate-400 mb-3">
                Esquema de la ruta {hoveredStop ? `· ${hoveredStop}` : ''}
              </div>
              <svg viewBox="0 0 540 110" className="w-full h-auto" aria-label="Esquema metro Sol a Chamartín">
                {/* Line 1 track */}
                <line x1="36" y1="36" x2="290" y2="36" stroke="#1d9bd7" strokeWidth="6" strokeLinecap="round" />
                {/* Transfer link */}
                <line x1="290" y1="36" x2="290" y2="74" stroke="#64748b" strokeWidth="3" strokeDasharray="4 4" />
                {/* Line 10 track */}
                <line x1="290" y1="74" x2="504" y2="74" stroke="#db2777" strokeWidth="6" strokeLinecap="round" />

                {/* Line 1 nodes */}
                {[
                  { x: 36, name: 'Sol', main: true },
                  { x: 100, name: 'Gran Vía', main: false },
                  { x: 164, name: 'Bilbao', main: false },
                  { x: 228, name: 'Ríos Rosas', main: false },
                  { x: 290, name: 'Transbordo (L1 → L10)', main: true },
                ].map((st) => (
                  <g
                    key={st.name}
                    onMouseEnter={() => setHoveredStop(st.name)}
                    onMouseLeave={() => setHoveredStop(null)}
                    className="cursor-pointer"
                  >
                    <circle
                      cx={st.x}
                      cy={36}
                      r={st.main ? 8 : 5}
                      fill="#ffffff"
                      stroke="#1d9bd7"
                      strokeWidth={st.main ? 3.5 : 2.5}
                    />
                    {st.main && (
                      <text
                        x={st.x}
                        y={18}
                        textAnchor={st.x < 60 ? 'start' : 'middle'}
                        className="fill-slate-800 dark:fill-slate-200 text-[11px] font-semibold"
                      >
                        {st.x < 60 ? 'Sol' : 'Transbordo'}
                      </text>
                    )}
                  </g>
                ))}

                {/* Line 10 nodes */}
                {[
                  { x: 290, name: 'Andén Línea 10', main: false },
                  { x: 398, name: 'Nuevos Ministerios', main: false },
                  { x: 504, name: 'Chamartín (casa de tía Ewa)', main: true },
                ].map((st) => (
                  <g
                    key={st.name}
                    onMouseEnter={() => setHoveredStop(st.name)}
                    onMouseLeave={() => setHoveredStop(null)}
                    className="cursor-pointer"
                  >
                    <circle
                      cx={st.x}
                      cy={74}
                      r={st.main ? 8 : 5}
                      fill="#ffffff"
                      stroke="#db2777"
                      strokeWidth={st.main ? 3.5 : 2.5}
                    />
                    {st.main && (
                      <text
                        x={st.x}
                        y={98}
                        textAnchor="end"
                        className="fill-slate-800 dark:fill-slate-200 text-[11px] font-semibold"
                      >
                        Chamartín
                      </text>
                    )}
                  </g>
                ))}
              </svg>
            </div>
          </section>

          {/* Right Departure Calculator Card */}
          <aside className="rounded-2xl bg-white dark:bg-[#1a1f27] border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-[13px] font-semibold text-slate-700 dark:text-slate-200">
                <Clock className="h-4 w-4 text-[#0f6f7a] dark:text-sky-400" />
                <span>Hora límite en casa</span>
              </div>

              <div className="mt-3 grid grid-cols-4 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
                {(['21:30', '22:00', '22:30', '00:00'] as const).map((time) => (
                  <button
                    key={time}
                    onClick={() => setArrivalTarget(time)}
                    className={`py-1.5 rounded-md text-[12.5px] font-mono tabular-nums font-semibold transition-colors ${
                      arrivalTarget === time
                        ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                    }`}
                  >
                    {time}
                  </button>
                ))}
              </div>

              <div className="mt-6">
                <div className="text-[12.5px] text-slate-500 dark:text-slate-400">
                  Último tren recomendado desde Sol
                </div>
                <div className="mt-1 text-[42px] font-bold tracking-tight font-mono tabular-nums text-[#0f6f7a] dark:text-sky-400 leading-none">
                  {leaveTime}
                </div>
                <p className="mt-3 text-[13.5px] leading-relaxed text-slate-600 dark:text-slate-300">
                  Incluye 5 minutos de margen antes de bajar al andén. Para llegar a casa antes de las{' '}
                  <span className="font-semibold tabular-nums">{arrivalTarget}</span>, sal de Puerta del Sol como muy tarde a las{' '}
                  <span className="font-semibold tabular-nums">{leaveTime}</span>.
                </p>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800 text-[12.5px] text-slate-500 dark:text-slate-400 space-y-1">
              <div className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5" />
                <span>Paradas clave: {LINE_1_STOPS.slice(0, 3).join(' · ')} → {LINE_10_STOPS[LINE_10_STOPS.length - 1]}</span>
              </div>
              <div>Datos orientativos para la planificación del viaje.</div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
