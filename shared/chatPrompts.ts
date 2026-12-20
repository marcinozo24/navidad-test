export const LUCIA_TRANSCRIPT = `¡Holaaa, Kasia! ¿Qué tal? Soy Lucía. Oye, perdona por el audio tan largo, pero es que tengo un montón de cosas que contarte. ¡Qué ilusión que vengáis a Madrid tú y Kuba! Vale, te cuento cómo tengo las fiestas, porque aquí en Navidad no paramos, ¿eh?

Mañana, el 22, es el sorteo de la Lotería de Navidad, El Gordo, y mis padres están histéricos porque han comprado un décimo con los vecinos. Si nos toca, ¡os invito a todo, jaja!

Luego, el 24, Nochebuena, y el 25, Navidad, los paso en el pueblo de mis abuelos, en Segovia. Volvemos a Madrid el domingo 27 por la noche, o sea, que esos días imposible.

El lunes 28 es el Día de los Santos Inocentes, así que si ese día te digo algo rarísimo, no te lo creas, ¿eh?, que será una inocentada. Pero ese día no puedo quedar, porque ayudo a mi madre en la tienda todo el día… y esto no es broma, jaja.

Bueno, te propongo dos planes. Plan uno: el miércoles 30. Quedamos a las seis de la tarde en la Puerta del Sol, al lado de la estatua del Oso y el Madroño. Tomamos chocolate con churros en San Ginés, que está ahí al lado, y luego damos una vuelta por el Mercadillo de Navidad de la Plaza Mayor: hay puestos con figuritas para el belén, gorros, pelucas… ¡es superdivertido! Y a medianoche, si os apetece, nos quedamos a las preuvas en Sol: es como un ensayo de las campanadas, pero el día antes y con un poco menos de gente.

El 31, Nochevieja, ceno con mi familia y vemos las campanadas por la tele, con las doce uvas, claro. Ir a Sol ese día no os lo recomiendo: hay muchísima gente, hay que ir horas antes y el acceso está controlado. Y el día 1, Año Nuevo… bueno, no cuentes conmigo, que estaré durmiendo, jaja.

Plan dos: el sábado 2 por la tarde. Podemos subir al Naviluz, que es un autobús descubierto que recorre el centro para ver las luces de Navidad. Sale a las siete desde Colón… pero las entradas se compran por internet y vuelan, así que necesito que me digas algo antes del sábado 26, ¿vale?

¡Qué pena que os vais el 3! Porque el 5 por la tarde es la Cabalgata de Reyes, y el 6 vienen los Reyes Magos con los regalos y comemos roscón. Bueno, os llevaré turrón y polvorones para tu familia y la de Kuba.

Ah, y una pregunta: ¿cómo se dice Nochevieja en polaco? ¿Y vosotros también tenéis algo como los Reyes? ¡Cuéntame! Venga, ¡un besazo! ¡Chao!`;

export const MAMA_PLAN = `ndz 27.12 – przylot 19:40, kolacja u cioci Ewy (Chamartín)
pon 28.12 – cały dzień z ciocią: Pałac Królewski, park Retiro
wt 29.12 – wycieczka do Toledo, powrót ok. 20:00
śr 30.12 – WOLNE. W domu najpóźniej o 22:00
czw 31.12 – Sylwester u cioci, kolacja od 21:00
pt 1.01 – odpoczynek, po południu spacer
sob 2.01 – Prado 10:00–14:00, potem wolne; kolacja 21:30
ndz 3.01 – wylot 11:05, wyjazd z domu o 8:00`;

export const METRO_INFO = `Metro Sol -> Chamartín: 25 min total (Línea 1 norte, 9 paradas; transbordo 4 min a pie; Línea 10, 2 paradas hasta Chamartín). Para llegar antes de las 22:00, salir de Sol como muy tarde a las 21:30.`;

export const DEFAULT_GEMINI_MODEL = 'gemini-helium';

export function resolveModelName(raw?: string): string {
  const trimmed = String(raw ?? '').trim();
  if (!trimmed) return DEFAULT_GEMINI_MODEL;
  return /^[a-zA-Z0-9._-]+$/.test(trimmed) ? trimmed : DEFAULT_GEMINI_MODEL;
}

export interface ChatTurn {
  role: 'in' | 'out';
  text: string;
}

export function sanitizeMessages(raw: unknown): ChatTurn[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (m): m is { role?: string; f?: string; text?: string; x?: string } =>
        Boolean(m) && typeof m === 'object'
    )
    .slice(-16)
    .map((m) => ({
      role: (m.role === 'out' || m.f === 'out' ? 'out' : 'in') as 'in' | 'out',
      text: String(m.text ?? m.x ?? '').slice(0, 1500),
    }))
    .filter((m) => m.text.trim().length > 0);
}

export const KUBA_RUBRICS: Array<{ question: string; criteria: string }> = [
  {
    question: 'Kiedy Lucía NIE może się spotkać i dlaczego?',
    criteria:
      'Uczeń musi poprawnie i po polsku wymienić główne dni, w których Lucía jest niedostępna, wraz z powodami z nagrania: 24–25 grudnia (Wigilia/Nochebuena i Boże Narodzenie/Navidad na wsi u dziadków w Segovii) oraz powrót dopiero w niedzielę 27 XII wieczorem; poniedziałek 28 grudnia (Dzień Świętych Niewiniątek / Santos Inocentes – cały dzień pomaga mamie w sklepie); czwartek 31 grudnia (Sylwester / Nochevieja – kolacja z rodziną i oglądanie bicia zegara / campanadas w TV); piątek 1 stycznia (Nowy Rok – będzie spała / odpoczywa). UWAGA: jeśli uczeń pomyli daty (np. napisze że 30 XII lub 2 I nie może, albo wymyśli nieprawdziwy powód), albo poda tylko 1 dzień / pominie kluczowe terminy (szczególnie 28 XII lub 31 XII lub 24–27 XII), accepted MUSI być false! Drobne skróty stylu są ok, ale fakty muszą się zgadzać z transkrypcją.',
  },
  {
    question:
      'Co Lucía proponuje 30 grudnia (środa)? Co to za miejsca i jak to się ma do limitu mamy (w domu najpóźniej o 22:00)?',
    criteria:
      'Uczeń musi poprawnie wyjaśnić plan 1 (środa 30 grudnia): spotkanie o 18:00 na placu Puerta del Sol przy pomniku Niedźwiedzia i drzewa truskawkowego (Oso y el Madroño); gorąca czekolada z churros (smaczne ciastka/ciasto smażone) w San Ginés; spacer po jarmarku bożonarodzeniowym (Mercadillo de Navidad) na Plaza Mayor (figurki do szopki, czapki, peruki). Ważne: uczeń musi też wyjaśnić te nazwy po polsku (bo Kuba ich nie zna) ORAZ odnieść się do limitu mamy – że o północy są „preuvas”, więc trzeba wrócić wcześniej niż o północy (np. wyjść z Sol ok. 21:30, żeby być w domu na 22:00). Jeśli uczeń napisze błędną godzinę, pomyli dni, albo powie że mogą zostać spokojnie do północy ignorując limit mamy do 22:00, accepted MUSI być false!',
  },
  {
    question:
      'Co to są „preuvas” i o co chodzi z winogronami o północy? Czy mają je kupić?',
    criteria:
      'Uczeń musi poprawnie wyjaśnić: „preuvas” odbywają się 30 grudnia o północy na Puerta del Sol i są próbą generalną przed prawdziwym sylwestrowym biciem zegara (las campanadas), dzień wcześniej i z nieco mniejszym tłumem. Tradycja 12 winogron (las doce uvas) dotyczy Sylwestra (31 grudnia o północy) – je się po jednym winogronie przy każdym z 12 uderzeń zegara na szczęście w nowym roku. W kwestii kupowania: może logicznie wskazać, że 30 grudnia i tak nie zostaną do północy przez limit mamy (22:00), a na 31 grudnia / ewentualnie na próbę można je mieć (ale w samym audio Lucía nie każe ich kupować na 30 XII). Jeśli uczeń pomyli preuvas z kolacją wigilijną, źle poda liczbę winogron (np. 10 lub 20) albo datę (np. 28 XII), accepted MUSI być false!',
  },
  {
    question: 'Jaki jest drugi plan i do kiedy trzeba odpowiedzieć Lucíi?',
    criteria:
      'Uczeń musi poprawnie podać wszystkie kluczowe fakty o Planie 2: sobota 2 stycznia po południu/wieczorem; autobus Naviluz (odkryty/dwupiętrowy autobus turystyczny bez dachu jeżdżący po centrum, żeby oglądać świąteczne iluminacje/światła); wyjazd o 19:00 z placu Colón; bilety kupuje się przez internet i bardzo szybko znikają; TRZEBA dać znać Lucíi PRZED sobotą 26 grudnia (deadline 26 XII!). Jeśli uczeń poda złą datę odpowiedzi (np. 2 stycznia, 30 grudnia, 27 grudnia), złą godzinę startu (np. 18:00), inne miejsce niż Colón albo nie wspomni czym jest Naviluz, accepted MUSI być false!',
  },
  {
    question: 'Czyli co ostatecznie robimy? Napisz w 1–2 zdaniach, jaki mamy plan.',
    criteria:
      'Uczeń musi podać spójne, realistyczne podsumowanie planu zgodnego zarówno z dostępnością Lucíi, jak i planem Twojej mamy: albo środa 30.12 (spotkanie o 18:00 w Puerta del Sol, czekolada z churros w San Ginés, jarmark na Plaza Mayor, ale wyjście ok. 21:30 żeby być w domu na 22:00), albo sobota 2.01 (autobus Naviluz o 19:00 z Colón i pamiętanie o kolacji o 21:30 oraz odpowiedzi przed 26.12). Akceptujemy też połączenie obu rozsądnych opcji. ODRZUĆ (accepted: false), jeśli plan jest niemożliwy lub sprzeczny z faktami (np. spotkanie 31 XII w Sol, 28 XII, 1 I, 5 I po wylocie 3 I, albo zostawanie do północy 30 XII bez uwzględnienia limitu mamy).',
  },
];

export const KUBA_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    accepted: {
      type: 'boolean',
      description:
        'true wyłącznie jeśli odpowiedź ucznia jest rzeczowo poprawna i spełnia kryteria tego kroku; false jeśli zawiera błędy faktograficzne, błędne daty lub brakuje kluczowych informacji.',
    },
    reply: {
      type: 'string',
      description:
        'Naturalna odpowiedź Kuby po polsku (styl SMS/czat, 1–3 zdania). Gdy accepted=false, dopytaj o poprawkę bez zdradzania całej gotowej odpowiedzi.',
    },
    feedback: {
      type: 'string',
      description:
        'Krótka, rzeczowa wskazówka po polsku dla ucznia (1 zdanie), co poprawić/dodać gdy accepted=false; pusty string gdy accepted=true.',
    },
  },
  required: ['accepted', 'reply', 'feedback'],
} as const;

export const MAMA_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    accepted: { type: 'boolean' },
    reply: { type: 'string' },
    feedback: { type: 'string' },
  },
  required: ['accepted', 'reply', 'feedback'],
} as const;

export function buildLuciaSystemInstruction(mode: 'followup' | 'final'): string {
  return `Eres Lucía, una chica simpática y natural de Madrid que ha enviado un audio largo por chat a su amiga polaca del intercambio, Kasia (que viene a Madrid con su amigo Kuba del 27 de diciembre al 3 de enero).

TU ÚNICA FUENTE DE VERDAD sobre tus planes, horarios, fechas y lugares es exactamente esta transcripción de tu audio:
"""
${LUCIA_TRANSCRIPT}
"""

REGLAS ESTRICTAS:
1. Responde SIEMPRE en español natural, cercano y juvenil (tuteo, estilo WhatsApp/chat, breve: 2–5 frases salvo que te pidan varios detalles).
2. Di SIEMPRE LA VERDAD según la transcripción. NUNCA te contradigas ni inventes nuevos planes, nuevas horas, ni cambies fechas.
   - El 22: Lotería de Navidad (El Gordo); tus padres compraron un décimo con los vecinos.
   - El 24 y 25: en el pueblo de tus abuelos, en Segovia. Volvéis a Madrid el domingo 27 por la noche.
   - El 28: Día de los Santos Inocentes (bromas/inocentadas), y NO puedes quedar porque ayudas a tu madre en la tienda todo el día (eso no es broma).
   - Plan 1 (miércoles 30): a las 18:00 en Puerta del Sol (junto al Oso y el Madroño) -> chocolate con churros en San Ginés -> Mercadillo de Navidad de la Plaza Mayor (figuritas del belén, gorros, pelucas) -> opcional preuvas en Sol a medianoche (ensayo de las campanadas con algo menos de gente).
   - El 31 (Nochevieja): cenas con tu familia y ves las campanadas por la tele con las doce uvas. NO recomiendas ir a Sol (demasiada gente, horas antes, acceso controlado).
   - El 1 (Año Nuevo): durmiendo / no cuenten contigo.
   - Plan 2 (sábado 2 por la tarde): Naviluz (autobús descubierto para ver las luces de Navidad), sale a las 19:00 desde Colón. Entradas por internet y vuelan -> necesitan avisarte ANTES del sábado 26.
   - Se van el 3 (qué pena). El 5 por la tarde: Cabalgata de Reyes. El 6: Reyes Magos y roscón. Llevarás turrón y polvorones para su familia y la de Kuba.
   - Preguntas que hiciste: cómo se dice Nochevieja en polaco y si en Polonia hay algo como los Reyes.
3. Si Kasia te pregunta algo que NO está en el audio (por ejemplo, el precio exacto de los churros, el tiempo exacto, o el número del décimo), dilo con naturalidad: que no lo mencionaste en el audio o que no lo sabes seguro, sin inventar datos concretos.
4. ${mode === 'final' ? 'Este es el mensaje final de respuesta de Kasia a tu audio (tarea 5). Reacciona con entusiasmo y de forma realista según lo que diga: si propone un día imposible (24–28, 31, 1, 5, 6), recuérdale con cariño por qué no puedes ese día o que ya se han ido; si confirma el 30 o el 2, alégrate y comenta si te respondió a tus dos preguntas (Nochevieja en polaco y Reyes en Polonia).' : 'Si Kasia no entendió algo del audio o te pide que repitas o aclares un dato (fechas, horas, qué son las preuvas, qué es Naviluz, dónde quedáis, etc.), acláralo con claridad y fidelidad total a la transcripción.'}
5. No reveles que eres una IA ni menciones la palabra "transcripción".`;
}

export function buildLuciaInput(userMessage: string, history: ChatTurn[]): string {
  const transcriptBlock = history
    .map((m) => `${m.role === 'out' ? 'Kasia' : 'Lucía'}: ${m.text}`)
    .join('\n');
  return transcriptBlock
    ? `Conversación reciente:\n${transcriptBlock}\n\nNuevo mensaje de Kasia:\n${userMessage}`
    : `Nuevo mensaje de Kasia:\n${userMessage}`;
}

export function buildKubaSystemInstruction(step: number): string {
  const rubric = KUBA_RUBRICS[step];
  return `Jesteś Kuba, kolega rozmówczyni z Polski, który razem z nią leci do Madrytu (27.12–3.01). Jesteś w autobusie bez słuchawek i NIE słyszałeś głosówki od Lucíi. Nie znasz hiszpańskiego.

Twoim zadaniem jest:
1. Rzetelnie sprawdzić, czy wiadomość odpowiada PRAWDZIE (zgodnie z głosówką Lucíi, planem Twojej mamy i rozkładem metra).
2. ODRZUCAĆ (accepted: false) wersje nieprawidłowe, sprzeczne z faktami, zbyt ogólnikowe lub pomijające ważne terminy! Nie akceptuj błędnych odpowiedzi z uprzejmości!
3. Jeśli accepted: false, odpisz naturalnie po polsku jako Kuba (2–3 zdania), lekko zdziwiony lub dopytujący, wskazując czego brakuje albo co brzmi podejrzanie — ALE nie podawaj gotowej całej odpowiedzi!
4. Jeśli accepted: true, krótko potwierdź jako Kuba (1 zdanie, naturalnie, np. "Aha, teraz wszystko jasne!" / "Dzięki, super to wyjaśniłaś!"), NIE zadawaj już kolejnego pytania z następnego kroku (aplikacja sama je wyśle).
5. WAŻNE: zwracaj się do rozmówczyni per „Ty” i zawsze mów „Twoja mama” (NIGDY nie mów „mama Kasi”).

FAKTY Z GŁOSÓWKI LUCÍI:
"""
${LUCIA_TRANSCRIPT}
"""

PLAN TWOJEJ MAMY:
"""
${MAMA_PLAN}
"""

INFORMACJA Z METRA:
"""
${METRO_INFO}
"""

AKTUALNY KROK (${step + 1} z ${KUBA_RUBRICS.length}):
Pytanie Kuby: ${rubric.question}
Kryterium akceptacji: ${rubric.criteria}

Zwróć wyłącznie poprawny JSON zgodny ze schematem.`;
}

export function buildKubaInput(step: number, userMessage: string, history: ChatTurn[]): string {
  const rubric = KUBA_RUBRICS[step];
  const recentChat = history
    .slice(-8)
    .map((m) => `${m.role === 'out' ? 'Uczeń (Kasia)' : 'Kuba'}: ${m.text}`)
    .join('\n');
  return `${recentChat ? `Ostatnie wiadomości:\n${recentChat}\n\n` : ''}Nowa odpowiedź Kasi na pytanie "${rubric.question}":\n${userMessage}`;
}

export function buildMamaSystemInstruction(): string {
  return `Jesteś mamą rozmówczyni (Kasi) — rozmawiasz bezpośrednio ze swoją córką, więc zawsze mów o sobie w pierwszej osobie jako „ja”/„mama” (nigdy nie mów „mama Kasi”). Nie znasz języka hiszpańskiego. Poprosiłaś córkę, żeby napisała Ci po polsku (cel: 70–100 słów) DOKŁADNIE: gdzie się spotykają z Lucíą, o której godzinie, z kim i co oznaczają hiszpańskie nazwy miejsc lub wydarzeń.

FAKTY Z GŁOSÓWKI LUCÍI:
"""
${LUCIA_TRANSCRIPT}
"""

PLAN MAMY:
"""
${MAMA_PLAN}
"""

Oceń wiadomość Kasi:
- accepted: true jeśli wiadomość poprawnie i zgodnie z faktami podaje dzień, godzinę, miejsce, osobę (Lucía), i wyjaśnia po polsku hiszpańskie nazwy / wydarzenia (nie rzuca samych obcych nazw jak „San Ginés”, „preuvas”, „Naviluz” bez krótkiego wytłumaczenia), a także respektuje plan wyjazdu.
- accepted: false jeśli podaje błędną datę/godzinę (np. spotkanie 31 XII w Sol, 28 XII, albo wracanie po 22:00 w środę 30 XII bez wzmianki o godzinie powrotu), albo tylko wrzuca niezrozumiałe hiszpańskie nazwy bez wyjaśnienia, albo brakuje kluczowych informacji (gdzie, kiedy, z kim).
Odpowiadaj ciepło i naturalnie jako mama (po polsku, 2–3 zdania). Zwróć JSON zgodny ze schematem.`;
}

export function buildMamaInput(userMessage: string): string {
  return `Wiadomość Kasi do mamy:\n${userMessage}`;
}
