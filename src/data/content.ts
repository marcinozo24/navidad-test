import type { CalEventKey, ChatId, TabId, TaskId, WikiArticleId } from '../types';

export const LUCIA_AUDIO_URL =
  '/assets/aistudio/ElevenLabs_2026-12-20T10_52_09_Sofia_-_Natural_Conversations_pvc_s36_sim32_v4_acda0832.mp3';

export const LUCIA_SCRIPT = `¡Holaaa, Kasia! ¿Qué tal? Soy Lucía. Oye, perdona por el audio tan largo, pero es que tengo un montón de cosas que contarte. ¡Qué ilusión que vengáis a Madrid tú y Kuba! Vale, te cuento cómo tengo las fiestas, porque aquí en Navidad no paramos, ¿eh?

Mañana, el 22, es el sorteo de la Lotería de Navidad, El Gordo, y mis padres están histéricos porque han comprado un décimo con los vecinos. Si nos toca, ¡os invito a todo, jaja!

Luego, el 24, Nochebuena, y el 25, Navidad, los paso en el pueblo de mis abuelos, en Segovia. Volvemos a Madrid el domingo 27 por la noche, o sea, que esos días imposible.

El lunes 28 es el Día de los Santos Inocentes, así que si ese día te digo algo rarísimo, no te lo creas, ¿eh?, que será una inocentada. Pero ese día no puedo quedar, porque ayudo a mi madre en la tienda todo el día… y esto no es broma, jaja.

Bueno, te propongo dos planes. Plan uno: el miércoles 30. Quedamos a las seis de la tarde en la Puerta del Sol, al lado de la estatua del Oso y el Madroño. Tomamos chocolate con churros en San Ginés, que está ahí al lado, y luego damos una vuelta por el Mercadillo de Navidad de la Plaza Mayor: hay puestos con figuritas para el belén, gorros, pelucas… ¡es superdivertido! Y a medianoche, si os apetece, nos quedamos a las preuvas en Sol: es como un ensayo de las campanadas, pero el día antes y con un poco menos de gente.

El 31, Nochevieja, ceno con mi familia y vemos las campanadas por la tele, con las doce uvas, claro. Ir a Sol ese día no os lo recomiendo: hay muchísima gente, hay que ir horas antes y el acceso está controlado. Y el día 1, Año Nuevo… bueno, no cuentes conmigo, que estaré durmiendo, jaja.

Plan dos: el sábado 2 por la tarde. Podemos subir al Naviluz, que es un autobús descubierto que recorre el centro para ver las luces de Navidad. Sale a las siete desde Colón… pero las entradas se compran por internet y vuelan, así que necesito que me digas algo antes del sábado 26, ¿vale?

¡Qué pena que os vais el 3! Porque el 5 por la tarde es la Cabalgata de Reyes, y el 6 vienen los Reyes Magos con los regalos y comemos roscón. Bueno, os llevaré turrón y polvorones para tu familia y la de Kuba.

Ah, y una pregunta: ¿cómo se dice Nochevieja en polaco? ¿Y vosotros también tenéis algo como los Reyes? ¡Cuéntame! Venga, ¡un besazo! ¡Chao!`;

export const KUBA_QUESTIONS: string[] = [
  'Hej! Lucía podobno nagrała Ci długą głosówkę? Ja nie mogę jej odsłuchać, jestem w autobusie bez słuchawek.\nNapisz mi po polsku: kiedy ona NIE może się spotkać i dlaczego?',
  'Aha, jasne. A co proponuje? Słyszałem coś o 30 grudnia. Co to za miejsca, bo nic mi te nazwy nie mówią. Pamiętaj, że Twoja mama chce nas w domu o 22:00.',
  'A te „preuvas” to co? I o co chodzi z winogronami o północy? Mamy je kupić?',
  'Ok. A ten drugi plan? Co to za autobus i do kiedy musimy jej odpowiedzieć?',
  'Czyli co ostatecznie robimy? Napisz w 1–2 zdaniach, jaki mamy plan.',
  'Super, teraz wszystko się zgadza! Napisz jeszcze do mamy (w zakładce Charla) i potwierdź wszystko Lucíi po hiszpańsku.',
];

export const MAMA_PLAN = `Kasiu, plan wyjazdu do Madrytu:

ndz 27.12 – przylot 19:40, kolacja u cioci Ewy (Chamartín)
pon 28.12 – cały dzień z ciocią: Pałac Królewski, park Retiro
wt 29.12 – wycieczka do Toledo, powrót ok. 20:00
śr 30.12 – WOLNE. W domu najpóźniej o 22:00
czw 31.12 – Sylwester u cioci, kolacja od 21:00
pt 1.01 – odpoczynek, po południu spacer
sob 2.01 – Prado 10:00–14:00, potem wolne; kolacja 21:30
ndz 3.01 – wylot 11:05, wyjazd z domu o 8:00`;

export const MAMA_ASK =
  'Jeśli się z kimś umawiacie, napisz mi DOKŁADNIE: gdzie, o której, z kim i co to za miejsca albo wydarzenia. Ja nie znam hiszpańskiego, więc same nazwy nic mi nie powiedzą.';

export const CHAT_META: Record<
  ChatId,
  { name: string; initials: string; color: string; status: string; lang: 'es' | 'pl' }
> = {
  lucia: {
    name: 'Lucía',
    initials: 'L',
    color: '#b83260',
    status: 'en línea · Madrid',
    lang: 'es',
  },
  kuba: {
    name: 'Kuba',
    initials: 'K',
    color: '#2563eb',
    status: 'w autobusie bez słuchawek',
    lang: 'pl',
  },
  mama: {
    name: 'Mama',
    initials: 'M',
    color: '#b47400',
    status: 'ostatnio aktywna o 9:16',
    lang: 'pl',
  },
};

export const CAL_TYPES: Array<{
  k: CalEventKey;
  label: string;
  short: string;
  color: string;
  bgSoft: string;
  textSoft: string;
  symbol: string;
}> = [
  {
    k: 'lu',
    label: 'Lucía no puede',
    short: 'Lucía ocupada',
    color: '#7c3aed',
    bgSoft: 'bg-violet-50 dark:bg-violet-950/50',
    textSoft: 'text-violet-800 dark:text-violet-200',
    symbol: '✕',
  },
  {
    k: 'pr',
    label: 'Propuesta de Lucía',
    short: 'Propuesta',
    color: '#0f6f7a',
    bgSoft: 'bg-teal-50 dark:bg-teal-950/50',
    textSoft: 'text-teal-900 dark:text-teal-200',
    symbol: '◆',
  },
  {
    k: 'no',
    label: 'Nosotros no podemos',
    short: 'Sin tiempo',
    color: '#525866',
    bgSoft: 'bg-slate-100 dark:bg-slate-800/70',
    textSoft: 'text-slate-800 dark:text-slate-200',
    symbol: '—',
  },
  {
    k: 'ok',
    label: '¡Quedamos!',
    short: 'Confirmado',
    color: '#c83e2b',
    bgSoft: 'bg-red-50 dark:bg-red-950/50',
    textSoft: 'text-red-900 dark:text-red-200',
    symbol: '★',
  },
];

export const DEFAULT_TAB_ORDER: TabId[] = ['tasks', 'chat', 'cal', 'kuba', 'metro', 'wiki'];

export const TASKS: Array<{
  id: TaskId;
  title: string;
  desc: string;
  tab: TabId;
  chat?: ChatId;
}> = [
  {
    id: 'audio',
    title: 'Escucha el audio de Lucía',
    desc: 'Escúchalo al menos dos veces. Si algo no queda claro, pregúntale a Lucía en español.',
    tab: 'chat',
    chat: 'lucia',
  },
  {
    id: 'kuba',
    title: 'Explícaselo a Kuba (en polaco)',
    desc: 'Cuéntale a Kuba qué ha dicho Lucía. No aceptará versiones incorrectas o incompletas.',
    tab: 'kuba',
  },
  {
    id: 'cal',
    title: 'Marca el calendario',
    desc: 'Anota qué días no puede Lucía, cuándo estáis ocupados vosotros, sus propuestas y el día acordado.',
    tab: 'cal',
  },
  {
    id: 'mama',
    title: 'Mensaje a tu madre (en polaco, 70–100 palabras)',
    desc: 'Explica dónde, cuándo, con quién y qué son los lugares o tradiciones españolas. Ella no habla español.',
    tab: 'chat',
    chat: 'mama',
  },
  {
    id: 'lucia',
    title: 'Responde a Lucía (en español, 80–120 palabras)',
    desc: 'Confirma el plan, explica qué no podéis hacer y responde a sus dos preguntas sobre Polonia.',
    tab: 'chat',
    chat: 'lucia',
  },
];

export interface WikiDayArticle {
  id: WikiArticleId;
  dateLabel: string;
  shortDate: string;
  title: string;
  subtitle: string;
  summary: string;
  infobox: Array<{ label: string; value: string }>;
  sections: Array<{ heading: string; paragraphs: string[] }>;
  vocabulary: Array<{ term: string; definition: string }>;
  related: WikiArticleId[];
}

export const WIKI_DAY_ARTICLES: Record<Exclude<WikiArticleId, 'overview'>, WikiDayArticle> = {
  '22-dic': {
    id: '22-dic',
    dateLabel: '22 de diciembre',
    shortDate: '22 dic',
    title: 'Sorteo Extraordinario de la Lotería de Navidad',
    subtitle: 'El comienzo popular de las fiestas navideñas en España',
    summary:
      'El 22 de diciembre se celebra en Madrid el sorteo extraordinario de la Lotería de Navidad, cuya primera edición tuvo lugar en 1812. Su premio principal se conoce popularmente como El Gordo.',
    infobox: [
      { label: 'Fecha', value: '22 de diciembre' },
      { label: 'Lugar del sorteo', value: 'Teatro Real de Madrid' },
      { label: 'Premio mayor', value: 'El Gordo' },
      { label: 'Primera edición', value: '1812 (Cádiz)' },
    ],
    sections: [
      {
        heading: 'Tradición y ambiente',
        paragraphs: [
          'En España existe una fuerte costumbre de compartir la suerte. Familias, amigos, vecinos y compañeros de trabajo suelen comprar juntos un décimo (la décima parte de un billete completo) o pequeñas participaciones.',
          'Durante toda la mañana del 22 de diciembre, millones de personas siguen el sorteo por televisión o radio. Los niños del Colegio de San Ildefonso sacan las bolas de dos bombos y cantan con una melodía característica tanto los números como los premios.',
        ],
      },
      {
        heading: '¿Por qué es tan importante?',
        paragraphs: [
          'Más que por el valor económico, este sorteo marca el inicio emocional de la Navidad en todo el país. Es habitual escuchar expresiones como «lo importante es la salud», repetida con humor por quienes no han ganado ningún premio.',
        ],
      },
    ],
    vocabulary: [
      { term: 'Décimo', definition: 'Cada una de las diez partes en que se divide un billete de lotería.' },
      { term: 'Bombo', definition: 'Esfera metálica giratoria donde se mezclan las bolas con los números.' },
      { term: 'El Gordo', definition: 'Nombre popular del primer premio de la Lotería de Navidad.' },
    ],
    related: ['24-dic', '25-dic', '06-ene'],
  },
  '24-dic': {
    id: '24-dic',
    dateLabel: '24 de diciembre',
    shortDate: '24 dic',
    title: 'Nochebuena',
    subtitle: 'Víspera de la Navidad y gran cena familiar',
    summary:
      'La Nochebuena es la noche del 24 de diciembre, dedicada tradicionalmente a reunirse con la familia alrededor de una cena especial y, en muchos hogares, acudir a la Misa del Gallo a medianoche.',
    infobox: [
      { label: 'Fecha', value: 'Noche del 24 de diciembre' },
      { label: 'Carácter', value: 'Celebración familiar y religiosa' },
      { label: 'Dulces típicos', value: 'Turrón, polvorones, mazapán' },
      { label: 'Tradición nocturna', value: 'Misa del Gallo (00:00)' },
    ],
    sections: [
      {
        heading: 'La cena y la sobremesa',
        paragraphs: [
          'En España, las familias suelen viajar a casa de los abuelos o al pueblo para cenar juntas. Los platos varían mucho según la región: son habituales el marisco, el cordero asado, el cochinillo o las sopas de pescado.',
          'Al final de la cena llegan los dulces típicos navideños: turrones (blando de Jijona y duro de Alicante), polvorones y mazapanes, acompañados de villancicos cantados con panderetas o zambombas.',
        ],
      },
      {
        heading: 'Regalos en Nochebuena',
        paragraphs: [
          'Aunque tradicionalmente los regalos se entregan el 6 de enero, hoy en día muchas familias incorporan también la visita de Papá Noel durante la noche del 24 para que los niños puedan estrenar algunos juguetes durante las vacaciones escolares.',
        ],
      },
    ],
    vocabulary: [
      { term: 'Misa del Gallo', definition: 'Misa católica que se celebra tradicionalmente a la medianoche del 24 de diciembre.' },
      { term: 'Villancico', definition: 'Canción popular de temática navideña.' },
      { term: 'Sobremesa', definition: 'Tiempo que se pasa conversando alrededor de la mesa después de comer o cenar.' },
    ],
    related: ['25-dic', '22-dic', '31-dic'],
  },
  '25-dic': {
    id: '25-dic',
    dateLabel: '25 de diciembre',
    shortDate: '25 dic',
    title: 'Navidad (Natividad del Señor)',
    subtitle: 'Día festivo nacional en toda España',
    summary:
      'El 25 de diciembre es día festivo en toda España. Se celebra el nacimiento de Jesús y suele dedicarse a una comida familiar tranquila, al descanso y a visitar el belén o los paseos con iluminación navideña.',
    infobox: [
      { label: 'Fecha', value: '25 de diciembre' },
      { label: 'Tipo', value: 'Festivo nacional' },
      { label: 'Actividad habitual', value: 'Comida familiar' },
      { label: 'Siguiente festivo', value: '1 de enero (Año Nuevo)' },
    ],
    sections: [
      {
        heading: 'Celebración en familia',
        paragraphs: [
          'Después de la cena prolongada de Nochebuena, el día de Navidad suele tener un ritmo más pausado. Muchas tiendas, oficinas y museos permanecen cerrados.',
          'En zonas rurales o pueblos de provincias como Segovia, es frecuente dar un paseo al sol del mediodía tras la comida y reunirse con vecinos y parientes.',
        ],
      },
      {
        heading: 'El belén',
        paragraphs: [
          'El belén (representación con figuras del nacimiento en Belén) es el adorno central de las casas y plazas españolas. En Madrid se exponen belenes históricos en ayuntamientos, iglesias y centros culturales.',
        ],
      },
    ],
    vocabulary: [
      { term: 'Belén', definition: 'Maqueta o escena con figuritas que representa el nacimiento de Jesús.' },
      { term: 'Día festivo', definition: 'Jornada no laborable establecida oficialmente en el calendario.' },
      { term: 'Turrón', definition: 'Dulce elaborado principalmente con almendras, miel y azúcar.' },
    ],
    related: ['24-dic', '28-dic', '06-ene'],
  },
  '28-dic': {
    id: '28-dic',
    dateLabel: '28 de diciembre',
    shortDate: '28 dic',
    title: 'Día de los Santos Inocentes',
    subtitle: 'La jornada de bromas e inocentadas en España',
    summary:
      'El 28 de diciembre tiene un origen religioso, pero en la España contemporánea se celebra principalmente como el día de las bromas, llamadas inocentadas, de manera similar al 1 de abril en otros países.',
    infobox: [
      { label: 'Fecha', value: '28 de diciembre' },
      { label: 'Costumbre principal', value: 'Bromas e inocentadas' },
      { label: 'Símbolo clásico', value: 'Muñeco de papel en la espalda' },
      { label: 'Ámbito', value: 'España e Hispanoamérica' },
    ],
    sections: [
      {
        heading: '¿Qué es una inocentada?',
        paragraphs: [
          'Durante todo el 28 de diciembre, amigos, familiares y compañeros se gastan pequeñas bromas. Cuando alguien se cree una historia absurda, se exclama: «¡Inocente, inocente!» o se recita la frase «Inocente palomita que te dejaste engañar».',
          'Incluso los periódicos, emisoras de radio y cadenas de televisión publican una noticia falsa y disparatada que se desmiente al día siguiente.',
        ],
      },
      {
        heading: 'El Mercadillo de la Plaza Mayor',
        paragraphs: [
          'En Madrid, muchos visitantes acuden en estos días a los puestos del mercado navideño de la Plaza Mayor para comprar pelucas, narices de payaso, gafas divertidas y artículos de broma típicos de esta fecha.',
        ],
      },
    ],
    vocabulary: [
      { term: 'Inocentada', definition: 'Broma o engaño inofensivo que se gasta el 28 de diciembre.' },
      { term: 'Monigote', definition: 'Muñeco sencillo recortado en papel que se pega en broma a la espalda de alguien.' },
      { term: 'Tomar el pelo', definition: 'Expresión coloquial que significa burlarse o gastar una broma a alguien.' },
    ],
    related: ['25-dic', '30-dic', '31-dic'],
  },
  '30-dic': {
    id: '30-dic',
    dateLabel: '30 de diciembre',
    shortDate: '30 dic',
    title: 'Las preuvas en la Puerta del Sol',
    subtitle: 'El ensayo popular de las campanadas de Fin de Año',
    summary:
      'Las preuvas son una celebración madrileña que tiene lugar la noche del 30 de diciembre en la Puerta del Sol. Funcionan como un ensayo general de las doce campanadas del día siguiente, normalmente en un ambiente algo más relajado.',
    infobox: [
      { label: 'Fecha', value: 'Noche del 30 de diciembre (23:59–00:00)' },
      { label: 'Lugar', value: 'Puerta del Sol, Madrid' },
      { label: 'Alternativa habitual', value: '12 gominolas en lugar de uvas' },
      { label: 'Motivo', value: 'Ensayo del reloj de la Real Casa de Correos' },
    ],
    sections: [
      {
        heading: 'Cómo surgieron',
        paragraphs: [
          'El reloj histórico de la Real Casa de Correos realiza pruebas técnicas de sonido y caída de la bola un día antes de Nochevieja. Con el tiempo, jóvenes y visitantes empezaron a reunirse en la plaza para celebrar un primer ensayo festivo con música y ambiente de fiesta.',
        ],
      },
      {
        heading: 'Ambiente en Madrid el día 30',
        paragraphs: [
          'Para muchos habitantes de la capital y turistas, el 30 de diciembre es el mejor día para quedar por el centro: visitar la estatua del Oso y el Madroño, merendar chocolate con churros en la Chocolatería San Ginés (abierta desde 1894) y recorrer el mercado de la Plaza Mayor sin las aglomeraciones extremas del 31.',
        ],
      },
    ],
    vocabulary: [
      { term: 'Preuvas', definition: 'Ensayo festivo de las doce campanadas que se celebra la noche anterior a Nochevieja.' },
      { term: 'Gominolas', definition: 'Caramelos blandos de goma y azúcar usados a menudo durante las preuvas.' },
      { term: 'Oso y el Madroño', definition: 'Famosa estatua de bronce en la Puerta del Sol y símbolo de Madrid.' },
    ],
    related: ['31-dic', '28-dic', '01-ene'],
  },
  '31-dic': {
    id: '31-dic',
    dateLabel: '31 de diciembre',
    shortDate: '31 dic',
    title: 'Nochevieja y las doce uvas',
    subtitle: 'Despedida del año viejo con las campanadas de Sol',
    summary:
      'Nochevieja es la última noche del año. En España es tradición cenar en familia y despedir el año comiendo doce uvas de la suerte al compás de las doce campanadas del reloj de la Puerta del Sol.',
    infobox: [
      { label: 'Fecha', value: '31 de diciembre' },
      { label: 'Momento clave', value: '00:00 (las doce campanadas)' },
      { label: 'Ritual', value: 'Comer 12 uvas en 36 segundos' },
      { label: 'Evento deportivo', value: 'San Silvestre Vallecana' },
    ],
    sections: [
      {
        heading: 'Las doce uvas de la suerte',
        paragraphs: [
          'A medianoche, las principales cadenas de televisión conectan en directo con el reloj de la Puerta del Sol en Madrid. Antes de las doce campanadas suenan los cuatro cuartos (el carillón); después se toma una uva con cada campanada para atraer buena suerte durante los doce meses del año nuevo.',
        ],
      },
      {
        heading: 'Acceso controlado en la Puerta del Sol',
        paragraphs: [
          'Acudir en persona a la Puerta del Sol en Nochevieja requiere paciencia: la policía desaloja y controla el aforo horas antes, se prohíben objetos de vidrio y la plaza se llena por completo. Por eso la mayoría de los madrileños ven las campanadas desde casa con sus familias.',
        ],
      },
    ],
    vocabulary: [
      { term: 'Campanadas', definition: 'Toques de campana que marcan las doce en punto de la medianoche del 31 de diciembre.' },
      { term: 'Los cuartos', definition: 'Cuatro pares de toques previos a las doce campanadas que indican que está a punto de empezar el cambio de año.' },
      { term: 'Cotillón', definition: 'Bolsa con confeti, antifaces, matasuegras y gorros para la fiesta posterior a la cena.' },
    ],
    related: ['30-dic', '01-ene', '05-ene'],
  },
  '01-ene': {
    id: '01-ene',
    dateLabel: '1 de enero',
    shortDate: '1 ene',
    title: 'Año Nuevo',
    subtitle: 'Primer día del año y festivo nacional',
    summary:
      'El 1 de enero es fiesta oficial en España. Después de la celebración nocturna de Nochevieja, la mayoría de las personas dedican la mañana al descanso y se reúnen en familia para la comida de Año Nuevo.',
    infobox: [
      { label: 'Fecha', value: '1 de enero' },
      { label: 'Tipo', value: 'Festivo nacional' },
      { label: 'Tradición televisiva', value: 'Concierto de Año Nuevo de Viena' },
      { label: 'Ambiente', value: 'Descanso y paseos tranquilos' },
    ],
    sections: [
      {
        heading: 'Mañana tranquila',
        paragraphs: [
          'Como en Nochevieja muchas celebraciones se alargan hasta la madrugada (con frecuencia terminando con chocolate con churros al amanecer), el día 1 por la mañana las calles de Madrid permanecen muy silenciosas.',
          'Al mediodía es habitual ver el Concierto de Año Nuevo por televisión antes de compartir un almuerzo familiar o un paseo por parques como El Retiro.',
        ],
      },
    ],
    vocabulary: [
      { term: 'Madrugada', definition: 'Periodo de tiempo comprendido entre la medianoche y el amanecer.' },
      { term: 'Resaca', definition: 'Cansancio o malestar que se siente tras dormir poco o celebrar hasta muy tarde.' },
      { term: 'Propósitos', definition: 'Metas o deseos que una persona se plantea cumplir durante el nuevo año.' },
    ],
    related: ['31-dic', '05-ene', '06-ene'],
  },
  '05-ene': {
    id: '05-ene',
    dateLabel: '5 de enero',
    shortDate: '5 ene',
    title: 'Cabalgata de Reyes',
    subtitle: 'Desfile nocturno de Melchor, Gaspar y Baltasar',
    summary:
      'La tarde del 5 de enero las ciudades y pueblos españoles se llenan de carrozas iluminadas, música y caramelos para recibir a los tres Reyes Magos de Oriente, que esa misma noche reparten regalos.',
    infobox: [
      { label: 'Fecha', value: 'Tarde del 5 de enero' },
      { label: 'Protagonistas', value: 'Melchor, Gaspar y Baltasar' },
      { label: 'Recorrido en Madrid', value: 'Castellana hasta Cibeles' },
      { label: 'Costumbre infantil', value: 'Dejar los zapatos limpios' },
    ],
    sections: [
      {
        heading: 'El desfile de ilusión',
        paragraphs: [
          'Las cabalgatas son el evento más esperado por los niños durante toda la Navidad. Desde grandes carrozas decoradas, los pajes y los Reyes Magos lanzan toneladas de caramelos al público.',
          'En Madrid, la Cabalgata recorre el Paseo de la Castellana hasta la Plaza de Cibeles, donde los Reyes ofrecen un discurso de bienvenida retransmitido por televisión.',
        ],
      },
      {
        heading: 'La noche mágica',
        paragraphs: [
          'Antes de irse a dormir, los niños limpian sus zapatos y los colocan cerca de la ventana o del árbol. Junto a ellos dejan agua o comida para los camellos y algún dulce para los Reyes.',
        ],
      },
    ],
    vocabulary: [
      { term: 'Carroza', definition: 'Plataforma móvil ricamente decorada que participa en un desfile.' },
      { term: 'Paje', definition: 'Ayudante de los Reyes Magos que reparte caramelos y recoge cartas.' },
      { term: 'Cabalgata', definition: 'Desfile festivo con música, personajes y carrozas por las calles.' },
    ],
    related: ['06-ene', '01-ene', '25-dic'],
  },
  '06-ene': {
    id: '06-ene',
    dateLabel: '6 de enero',
    shortDate: '6 ene',
    title: 'Día de Reyes (Epifanía)',
    subtitle: 'Regalos, roscón de Reyes y cierre de la Navidad',
    summary:
      'El 6 de enero, fiesta de la Epifanía, pone punto final a las vacaciones navideñas en España. Por la mañana se abren los regalos que han dejado los Reyes Magos y se come el tradicional roscón de Reyes.',
    infobox: [
      { label: 'Fecha', value: '6 de enero' },
      { label: 'Tipo', value: 'Festivo nacional' },
      { label: 'Dulce típico', value: 'Roscón de Reyes' },
      { label: 'Si te portas mal', value: 'Carbón dulce (de azúcar)' },
    ],
    sections: [
      {
        heading: 'El juego del roscón',
        paragraphs: [
          'El roscón de Reyes es un bollo redondo en forma de corona, aromatizado con agua de azahar y decorado con frutas escarchadas y azúcar. Puede tomarse solo o relleno de nata, crema o trufa.',
          'Dentro se esconden dos sorpresas envueltas: una figurita (generalmente de porcelana o cerámica) y una haba seca. La tradición manda coronar a quien encuentra la figurita, mientras que quien saca el haba debe pagar el roscón del año siguiente.',
        ],
      },
      {
        heading: 'Carbón dulce',
        paragraphs: [
          'Según la tradición, a los niños que no se han portado bien durante el año los Reyes les dejan carbón. Hoy en día es un dulce negro hecho de azúcar cristalizado que se vende como broma cariñosa en pastelerías y supermercados.',
        ],
      },
    ],
    vocabulary: [
      { term: 'Roscón', definition: 'Bollo tradicional en forma de anillo que se come el 6 de enero.' },
      { term: 'Haba', definition: 'Legumbre seca escondida dentro del roscón; quien la encuentra paga el dulce.' },
      { term: 'Fruta escarchada', definition: 'Trozos de fruta confitada y recubierta de azúcar brillante que decoran el roscón.' },
    ],
    related: ['05-ene', '25-dic', '22-dic'],
  },
};

export const WIKI_DATES_LIST: Array<{
  id: Exclude<WikiArticleId, 'overview'>;
  date: string;
  title: string;
  brief: string;
}> = [
  {
    id: '22-dic',
    date: '22 de diciembre',
    title: 'Lotería de Navidad (El Gordo)',
    brief: 'Sorteo extraordinario que abre las fiestas; los niños de San Ildefonso cantan los premios.',
  },
  {
    id: '24-dic',
    date: '24 de diciembre',
    title: 'Nochebuena',
    brief: 'Cena familiar de víspera de Navidad y Misa del Gallo a medianoche.',
  },
  {
    id: '25-dic',
    date: '25 de diciembre',
    title: 'Navidad',
    brief: 'Día festivo nacional dedicado al descanso y la comida familiar.',
  },
  {
    id: '28-dic',
    date: '28 de diciembre',
    title: 'Día de los Santos Inocentes',
    brief: 'Jornada de bromas llamadas inocentadas; los medios publican noticias falsas en humor.',
  },
  {
    id: '30-dic',
    date: '30 de diciembre',
    title: 'Las preuvas en Sol',
    brief: 'Ensayo popular de las campanadas a medianoche en la Puerta del Sol, menos masificado que el 31.',
  },
  {
    id: '31-dic',
    date: '31 de diciembre',
    title: 'Nochevieja',
    brief: 'Despedida del año comiendo las doce uvas al son de las campanadas por televisión.',
  },
  {
    id: '01-ene',
    date: '1 de enero',
    title: 'Año Nuevo',
    brief: 'Festivo nacional tranquilo tras la fiesta de Nochevieja.',
  },
  {
    id: '05-ene',
    date: '5 de enero',
    title: 'Cabalgata de Reyes',
    brief: 'Desfile de carrozas por la tarde en el que los Reyes Magos lanzan caramelos.',
  },
  {
    id: '06-ene',
    date: '6 de enero',
    title: 'Día de Reyes (Epifanía)',
    brief: 'Apertura de regalos, carbón dulce y roscón de Reyes con figurita y haba.',
  },
];
