import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, BookOpen, ChevronDown, Globe, X } from 'lucide-react';
import { WIKI_DATES_LIST, WIKI_DAY_ARTICLES } from '../data/content';
import type { WikiArticleId } from '../types';

interface WikipediaViewProps {
  activeArticle: WikiArticleId;
  openWikiTabs: WikiArticleId[];
  onNavigate: (id: WikiArticleId) => void;
  onCloseTab: (id: WikiArticleId) => void;
}

export function WikipediaView({
  activeArticle,
  openWikiTabs,
  onNavigate,
  onCloseTab,
}: WikipediaViewProps) {
  const [navOpen, setNavOpen] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeArticle]);

  const DateLink = ({
    id,
    children,
  }: {
    id: Exclude<WikiArticleId, 'overview'>;
    children: React.ReactNode;
  }) => (
    <button
      type="button"
      onClick={() => onNavigate(id)}
      className="inline font-medium text-[#2452b3] dark:text-[#7da7ff] underline decoration-[#2452b3]/35 dark:decoration-[#7da7ff]/35 underline-offset-2 hover:decoration-current transition-colors cursor-pointer"
    >
      {children}
    </button>
  );

  const dayArticle =
    activeArticle !== 'overview' ? WIKI_DAY_ARTICLES[activeArticle] : null;

  return (
    <div
      ref={scrollRef}
      lang="es"
      className="h-full overflow-y-auto bg-white dark:bg-[#14171c] text-slate-900 dark:text-slate-100"
    >
      {/* Internal Enciclopedia Sub-Tabs Bar */}
      <div className="sticky top-0 z-20 flex items-center gap-1 px-4 py-1.5 bg-[#f4f5f7] dark:bg-[#1a1e25] border-b border-slate-200 dark:border-slate-800 overflow-x-auto no-scrollbar">
        <span className="inline-flex items-center gap-1.5 pr-3 mr-1 border-r border-slate-300 dark:border-slate-700 text-[12px] font-serif font-semibold text-slate-600 dark:text-slate-300 shrink-0">
          <Globe className="h-3.5 w-3.5" />
          Enciclopedia Abierta
        </span>
        {openWikiTabs.map((tabId) => {
          const isCurrent = tabId === activeArticle;
          const label =
            tabId === 'overview'
              ? 'Navidad en España'
              : `${WIKI_DAY_ARTICLES[tabId].shortDate} · ${WIKI_DAY_ARTICLES[tabId].title.split('(')[0].trim()}`;
          return (
            <div
              key={tabId}
              className={`group flex items-center gap-1.5 h-7 px-2.5 rounded-md text-[12px] shrink-0 transition-colors ${
                isCurrent
                  ? 'bg-white dark:bg-[#262b35] text-slate-900 dark:text-slate-100 font-semibold border border-slate-200 dark:border-slate-700'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-white/60 dark:hover:bg-white/5'
              }`}
            >
              <button
                type="button"
                onClick={() => onNavigate(tabId)}
                className="max-w-[180px] truncate"
              >
                {label}
              </button>
              {tabId !== 'overview' && (
                <button
                  type="button"
                  aria-label={`Cerrar pestaña ${label}`}
                  onClick={() => onCloseTab(tabId)}
                  className="opacity-55 hover:opacity-100 rounded p-0.5 hover:bg-slate-200 dark:hover:bg-slate-700"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Main Encyclopedia Layout */}
      <div className="mx-auto flex max-w-[1160px]">
        {/* Left Navigation Sidebar */}
        <aside className="hidden md:block w-[210px] shrink-0 px-5 py-7 text-[13px] border-r border-slate-200/80 dark:border-slate-800/80">
          <div className="flex flex-col items-center text-center mb-6">
            <svg
              width="58"
              height="58"
              viewBox="0 0 64 64"
              className="text-slate-700 dark:text-slate-300"
              aria-hidden="true"
            >
              <circle cx="32" cy="32" r="27" fill="none" stroke="currentColor" strokeWidth="1.7" />
              <path
                d="M5 32h54M32 5c-11 11-11 43 0 54M32 5c11 11 11 43 0 54M11 19h42M11 45h42"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.2"
              />
            </svg>
            <div className="mt-2 font-serif text-[15px] font-semibold leading-tight text-slate-900 dark:text-slate-100">
              Enciclopedia Abierta
            </div>
            <div className="text-[11.5px] text-slate-500 dark:text-slate-400">
              La enciclopedia libre
            </div>
          </div>

          <nav className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() => onNavigate('overview')}
              className={`text-left py-1 text-[13px] hover:underline ${
                activeArticle === 'overview'
                  ? 'font-semibold text-slate-900 dark:text-slate-100'
                  : 'text-[#2452b3] dark:text-[#7da7ff]'
              }`}
            >
              Navidad en España
            </button>
            <div className="mt-4 mb-1 text-[11.5px] font-semibold text-slate-500 dark:text-slate-400">
              Fechas clave
            </div>
            {WIKI_DATES_LIST.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`text-left py-0.5 text-[12.5px] hover:underline transition-colors ${
                  activeArticle === item.id
                    ? 'font-semibold text-slate-900 dark:text-slate-100'
                    : 'text-[#2452b3] dark:text-[#7da7ff]'
                }`}
              >
                {item.date}
              </button>
            ))}
          </nav>

          <p className="mt-6 text-[11.5px] leading-relaxed text-slate-500 dark:text-slate-400">
            Haz clic en cualquier fecha para abrir su artículo en una nueva pestaña.
          </p>
        </aside>

        {/* Article Content */}
        <article className="flex-1 min-w-0 px-5 sm:px-9 py-6 pb-16">
          {/* Article Top Tabs */}
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 text-[13px] mb-4">
            <div className="flex items-center gap-4">
              <span className="pb-2 border-b-2 border-slate-900 dark:border-slate-100 font-medium text-slate-900 dark:text-slate-100">
                Artículo
              </span>
              <span className="pb-2 text-slate-500 dark:text-slate-400">Discusión</span>
            </div>
            <div className="flex items-center gap-4 text-slate-500 dark:text-slate-400">
              <span className="pb-2 border-b-2 border-slate-900 dark:border-slate-100 text-slate-900 dark:text-slate-100 font-medium">
                Leer
              </span>
              <span className="pb-2 hidden sm:inline">Ver historial</span>
            </div>
          </div>

          {!dayArticle ? (
            /* ===== OVERVIEW ARTICLE ===== */
            <div>
              <h1 className="font-serif text-[32px] sm:text-[36px] font-normal tracking-tight text-slate-900 dark:text-slate-100 border-b border-slate-200 dark:border-slate-800 pb-2">
                Navidad en España
              </h1>
              <div className="mt-1.5 mb-5 text-[12.5px] text-slate-500 dark:text-slate-400">
                De la Enciclopedia Abierta, la enciclopedia libre
              </div>

              {/* Infobox */}
              <aside className="sm:float-right sm:w-[280px] sm:ml-6 mb-5 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#1a1e25] p-3 text-[13px]">
                <div className="mb-2 rounded overflow-hidden bg-gradient-to-b from-[#0d1b2a] via-[#1b2d45] to-[#274060] p-3">
                  <svg
                    viewBox="0 0 240 120"
                    className="w-full h-[115px]"
                    aria-hidden="true"
                  >
                    <path
                      d="M15 120V66l24-18 24 18v54M150 120V56l32-24 34 24v64"
                      fill="#1e293b"
                    />
                    <path d="M84 120V78h72v42" fill="#2d3e57" />
                    <path d="M108 120V92h24v28" fill="#172030" />
                    <circle cx="120" cy="64" r="14" fill="#f8f4e8" />
                    <path
                      d="M120 55v9l6 4"
                      stroke="#172030"
                      strokeWidth="2.2"
                      fill="none"
                      strokeLinecap="round"
                    />
                    <path
                      d="M0 32q60 22 120 0t120 0"
                      fill="none"
                      stroke="#fbbf24"
                      strokeWidth="2"
                      strokeDasharray="2 7"
                      strokeLinecap="round"
                    />
                    <g fill="#fde68a">
                      <circle cx="38" cy="18" r="2.2" />
                      <circle cx="80" cy="24" r="1.6" />
                      <circle cx="120" cy="10" r="2.6" />
                      <circle cx="164" cy="22" r="1.8" />
                      <circle cx="204" cy="14" r="2.2" />
                    </g>
                    <rect x="30" y="78" width="6" height="9" fill="#f59e0b" opacity="0.6" />
                    <rect x="44" y="78" width="6" height="9" fill="#f59e0b" opacity="0.5" />
                    <rect x="172" y="70" width="7" height="10" fill="#f59e0b" opacity="0.6" />
                    <rect x="190" y="70" width="7" height="10" fill="#f59e0b" opacity="0.45" />
                  </svg>
                </div>
                <div className="text-center text-[12px] text-slate-600 dark:text-slate-400 mb-2.5">
                  Reloj de la Puerta del Sol e iluminación navideña en Madrid
                </div>
                <table className="w-full border-collapse text-[12.5px]">
                  <tbody className="divide-y divide-slate-200/80 dark:divide-slate-700/80">
                    <tr>
                      <th className="text-left font-semibold py-1.5 pr-2 align-top text-slate-700 dark:text-slate-300">
                        Tipo
                      </th>
                      <td className="py-1.5 text-slate-700 dark:text-slate-300">
                        Festividad religiosa y popular
                      </td>
                    </tr>
                    <tr>
                      <th className="text-left font-semibold py-1.5 pr-2 align-top text-slate-700 dark:text-slate-300">
                        Periodo
                      </th>
                      <td className="py-1.5 text-slate-700 dark:text-slate-300">
                        Del <DateLink id="22-dic">22 de diciembre</DateLink> al{' '}
                        <DateLink id="06-ene">6 de enero</DateLink>
                      </td>
                    </tr>
                    <tr>
                      <th className="text-left font-semibold py-1.5 pr-2 align-top text-slate-700 dark:text-slate-300">
                        Festivos
                      </th>
                      <td className="py-1.5 text-slate-700 dark:text-slate-300">
                        <DateLink id="25-dic">25 dic</DateLink>,{' '}
                        <DateLink id="01-ene">1 ene</DateLink>,{' '}
                        <DateLink id="06-ene">6 ene</DateLink>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </aside>

              <p className="text-[15.5px] leading-[1.72] max-w-[68ch] mb-4">
                La <b>Navidad en España</b> es el conjunto de celebraciones religiosas, familiares y
                populares que tienen lugar durante el invierno. A diferencia de otros países
                europeos, el periodo navideño no termina el{' '}
                <DateLink id="25-dic">25 de diciembre</DateLink> ni el día de{' '}
                <DateLink id="01-ene">Año Nuevo</DateLink>, sino que se extiende hasta el{' '}
                <DateLink id="06-ene">día de Reyes</DateLink>, cuando tradicionalmente los niños
                reciben sus regalos.
              </p>

              <p className="text-[15.5px] leading-[1.72] max-w-[68ch] mb-5">
                Una de las tradiciones más antiguas comienza el{' '}
                <DateLink id="22-dic">22 de diciembre</DateLink> con el sorteo extraordinario de la
                Lotería de Navidad, conocido popularmente como <i>El Gordo</i>. Muchas familias y
                vecinos compran juntos un <i>décimo</i> para compartir la ilusión.
              </p>

              {/* Table of contents */}
              <div className="inline-block border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#1a1e25] px-4 py-3 text-[13.5px] mb-6">
                <div className="font-semibold mb-1.5">Índice</div>
                <ol className="list-decimal list-inside space-y-0.5 text-[#2452b3] dark:text-[#7da7ff]">
                  <li>
                    <a href="#gastronomia" className="hover:underline">
                      Gastronomía típica
                    </a>
                  </li>
                  <li>
                    <a href="#madrid" className="hover:underline">
                      La Navidad en Madrid
                    </a>
                  </li>
                  <li>
                    <a href="#calendario" className="hover:underline">
                      Calendario de fechas clave
                    </a>
                  </li>
                </ol>
              </div>

              <h2
                id="gastronomia"
                className="font-serif text-[24px] font-normal border-b border-slate-200 dark:border-slate-800 pb-1 mt-4 mb-3"
              >
                Gastronomía típica
              </h2>
              <p className="text-[15.5px] leading-[1.72] max-w-[68ch] mb-3">
                Entre los dulces típicos destacan el <b>turrón</b> (elaborado con almendras y miel;
                el de Jijona es blando y el de Alicante, duro), los <b>polvorones</b> y el mazapán.
                Para el desayuno o la merienda en invierno es imprescindible el{' '}
                <b>chocolate con churros</b>: chocolate caliente muy espeso acompañado de masa frita
                crujiente.
              </p>

              <h2
                id="madrid"
                className="font-serif text-[24px] font-normal border-b border-slate-200 dark:border-slate-800 pb-1 mt-7 mb-3"
              >
                La Navidad en Madrid
              </h2>
              <p className="text-[15.5px] leading-[1.72] max-w-[68ch] mb-3">
                El corazón de las celebraciones madrileñas es la <b>Puerta del Sol</b>, junto a la
                estatua del <b>Oso y el Madroño</b> y el reloj de la Real Casa de Correos. En la
                cercana <b>Plaza Mayor</b> se instala el tradicional mercado de Navidad con figuras
                para el belén, gorros y artículos de broma muy demandados el{' '}
                <DateLink id="28-dic">28 de diciembre</DateLink>.
              </p>
              <p className="text-[15.5px] leading-[1.72] max-w-[68ch] mb-6">
                Además, el ayuntamiento activa el autobús turístico descubierto <b>Naviluz</b> para
                recorrer las calles iluminadas desde la Plaza de Colón. La noche del{' '}
                <DateLink id="30-dic">30 de diciembre</DateLink> se celebran las{' '}
                <i>preuvas</i> como ensayo general antes de la gran cita de{' '}
                <DateLink id="31-dic">Nochevieja</DateLink>.
              </p>

              {/* Interactive Holiday Navbox */}
              <section
                id="calendario"
                className="mt-8 border border-slate-300 dark:border-slate-700 clear-both"
              >
                <button
                  type="button"
                  onClick={() => setNavOpen((o) => !o)}
                  className="w-full flex items-center justify-between px-4 py-2.5 bg-[#e6eaf5] dark:bg-[#23293d] text-slate-900 dark:text-slate-100 text-[14px] font-bold"
                >
                  <span>Calendario navideño en España (haz clic en un día para leer más)</span>
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${navOpen ? 'rotate-180' : ''}`}
                  />
                </button>

                {navOpen && (
                  <div className="divide-y divide-slate-200 dark:divide-slate-800">
                    {WIKI_DATES_LIST.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onNavigate(item.id)}
                        className="w-full text-left flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4 px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-[#1c212a] cursor-pointer transition-colors"
                      >
                        <div className="sm:w-[155px] shrink-0 font-semibold text-[13.5px] text-[#2452b3] dark:text-[#7da7ff]">
                          {item.date}
                        </div>
                        <div className="text-[14px] text-slate-700 dark:text-slate-300 leading-snug">
                          <span className="font-semibold text-slate-900 dark:text-slate-100">
                            {item.title}:
                          </span>{' '}
                          {item.brief}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </section>
            </div>
          ) : (
            /* ===== INDIVIDUAL SPANISH DAY ARTICLE ===== */
            <div>
              <button
                type="button"
                onClick={() => onNavigate('overview')}
                className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#2452b3] dark:text-[#7da7ff] hover:underline mb-3"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Volver a Navidad en España</span>
              </button>

              <h1 className="font-serif text-[30px] sm:text-[34px] font-normal tracking-tight text-slate-900 dark:text-slate-100 border-b border-slate-200 dark:border-slate-800 pb-2">
                {dayArticle.title}
              </h1>
              <div className="mt-1.5 mb-5 text-[13px] text-slate-500 dark:text-slate-400">
                {dayArticle.dateLabel} · {dayArticle.subtitle}
              </div>

              <aside className="sm:float-right sm:w-[270px] sm:ml-6 mb-5 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#1a1e25] p-3 text-[13px]">
                <div className="font-serif font-semibold text-[14px] text-center pb-2 mb-2 border-b border-slate-200 dark:border-slate-700">
                  {dayArticle.dateLabel}
                </div>
                <table className="w-full border-collapse text-[12.5px]">
                  <tbody className="divide-y divide-slate-200/80 dark:divide-slate-700/80">
                    {dayArticle.infobox.map((row) => (
                      <tr key={row.label}>
                        <th className="text-left font-semibold py-1.5 pr-2 align-top text-slate-700 dark:text-slate-300">
                          {row.label}
                        </th>
                        <td className="py-1.5 text-slate-700 dark:text-slate-300">
                          {row.value}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </aside>

              <p className="text-[16px] leading-[1.72] max-w-[66ch] mb-5 font-medium text-slate-800 dark:text-slate-200">
                {dayArticle.summary}
              </p>

              {dayArticle.sections.map((sec) => (
                <section key={sec.heading} className="mb-6">
                  <h2 className="font-serif text-[23px] font-normal border-b border-slate-200 dark:border-slate-800 pb-1 mb-3">
                    {sec.heading}
                  </h2>
                  {sec.paragraphs.map((p, idx) => (
                    <p
                      key={idx}
                      className="text-[15.5px] leading-[1.72] max-w-[66ch] mb-3 text-slate-800 dark:text-slate-200"
                    >
                      {p}
                    </p>
                  ))}
                </section>
              ))}

              {/* Vocabulary section in Spanish */}
              <section className="mt-7 clear-both border-t border-slate-200 dark:border-slate-800 pt-5">
                <h2 className="font-serif text-[21px] font-normal mb-3">
                  Vocabulario útil
                </h2>
                <dl className="grid sm:grid-cols-3 gap-4">
                  {dayArticle.vocabulary.map((v) => (
                    <div
                      key={v.term}
                      className="rounded-lg border border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-[#1a1e25] p-3.5"
                    >
                      <dt className="font-semibold text-[14px] text-slate-900 dark:text-slate-100">
                        {v.term}
                      </dt>
                      <dd className="mt-1 text-[13px] leading-relaxed text-slate-600 dark:text-slate-300">
                        {v.definition}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>

              {/* Related Days */}
              <section className="mt-7 pt-5 border-t border-slate-200 dark:border-slate-800">
                <div className="text-[13px] font-semibold text-slate-500 dark:text-slate-400 mb-2">
                  Véase también
                </div>
                <div className="flex flex-wrap gap-4">
                  {dayArticle.related.map((relId) => {
                    if (relId === 'overview') return null;
                    const rel = WIKI_DAY_ARTICLES[relId];
                    return (
                      <button
                        key={relId}
                        type="button"
                        onClick={() => onNavigate(relId)}
                        className="inline-flex items-center gap-1.5 text-[14px] text-[#2452b3] dark:text-[#7da7ff] hover:underline"
                      >
                        <BookOpen className="h-3.5 w-3.5" />
                        <span>
                          {rel.dateLabel}: {rel.title.split('(')[0].trim()}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>
            </div>
          )}

          <footer className="mt-10 pt-4 border-t border-slate-200 dark:border-slate-800 text-[12px] text-slate-500 dark:text-slate-400">
            Esta página se editó por última vez el 18 dic 2026 · Contenido educativo en español.
          </footer>
        </article>
      </div>
    </div>
  );
}
