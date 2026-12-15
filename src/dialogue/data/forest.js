// Edad (anillos) de cada tocón; las semillas se ordenan de la más joven a la más vieja.
export const RINGS = { rojo: 4, azul: 1, verde: 3, amarillo: 5, violeta: 2 };
export const SEED_ORDER = Object.keys(RINGS).sort((a, b) => RINGS[a] - RINGS[b]);
// Lo que dice cada cuervo (el Diario lo recoge). Posiciones: de norte (arriba) a sur (abajo): verde, amarillo, azul, violeta, rojo.
// Dos mienten en TODO, uno dice SIEMPRE la verdad. Solución única por lógica: B dice la verdad → violeta.
export const CROW_LINES = {
  A: ['El puente NO está en el poste violeta.', 'Y está más arriba (más al norte) que el poste azul.'],
  B: ['El puente está en uno de los dos postes de más abajo.', 'Y no es el poste rojo.'],
  C: ['El puente está en el poste verde.', 'Y el cuervo A dice la verdad.'],
};
// Bosque del revés: ZORRO AYER (noticias de mañana), CARACOL «ATAJO», TRES CUERVOS (una pista veraz) y DOÑA RAÍZ (anillos del revés).
export const fox = {
  who: 'fox',
  entry: [{ if: '!met_fox', go: 'intro' }, { go: 'hub' }],
  nodes: {
    intro: {
      fx: ['set met_fox 1', 'journal characters/fox'],
      lines: [
        { t: '¡Último minuto! ¡Último minuto de ayer! Un esqueleto sin nombre llega al Claro Colgante y se queda mirando el suelo como si no fuese suyo.', m: 'happy' },
        { t: 'Zorro Ayer, del Diario del Día Anterior. Tengo la exclusiva de tu llegada. La escribí mañana por la tarde.', m: 'happy' },
        { t: 'Aquí las noticias llegan después de los hechos... o antes. Depende de cuánto corras con la libreta.', m: 'neutral' },
      ],
      go: 'hub',
    },
    hub: {
      lines: [{ if: '!fox_news', t: '¿Quieres las noticias? Hoy hay dos. Una de ayer y una de mañana. Las dos son un poco tristes. Es lo que vende.', m: 'neutral' }, { if: 'fox_news', t: '¿Otra vez tú? Tranquilo: aún no ha pasado nada. Todavía.', m: 'neutral' }],
      choices: [
        { t: '¿Qué hago aquí? ¿Y los tocones?', go: 'trees' },
        { t: '¿Cómo cruzo la cañada?', go: 'ravine' },
        { t: '¿Y lo del lago?', go: 'lake' },
        { if: '!fox_future', t: 'Dame la noticia de mañana.', go: 'future' },
        { if: 'fox_future', t: 'Repite la noticia de mañana.', go: 'future2' },
        { t: 'Luego.', go: 'bye' },
      ],
    },
    trees: { lines: [{ t: 'Aquí el suelo es la copa. Crecen hacia abajo porque alguien, hace mucho, les pidió que miraran lo que olvidamos.', m: 'neutral' }, { t: 'Cinco tocones con cinta de color: dos en este Claro, uno antes del abismo, uno después... y el quinto lo guarda el lago. Cuenta los anillos de cada uno: un anillo, un año. Te darán una semilla cada uno.', m: 'happy' }, { t: 'Con las cinco semillas ve a ver a Doña Raíz, al otro lado. Ella querrá que las ordenes por edad. No tiene más truco que contar bien.', m: 'neutral' }], fx: ['set fox_news 1'], go: 'hub' },
    ravine: { lines: [{ t: 'Al este está la Cañada del Revés. Cinco postes de color y tres cuervos que te dirán en cuál hay que cerrar los ojos.', m: 'neutral' }, { t: 'Dos de los cuervos mienten en todo lo que dicen. Uno no miente nunca. No te diré cuál: yo sólo cuento lo que ya pasó. Anota lo que dice cada uno y piensa. Si te equivocas, el abismo te devuelve a la entrada.', m: 'happy' }, { t: 'Pista de prensa: si dos afirmaciones no pueden ser verdad a la vez, no pueden salir de la misma boca sincera.', m: 'neutral' }], fx: ['set fox_news 1'], go: 'hub' },
    lake: { lines: [{ t: 'Más allá del abismo hay un lago que es un cielo. Te enseñará luces de colores. Hazlas AL REVÉS: lo último que vea, lo primero que pises. Es un lago educado, pero se confunde si le llevas la contraria.', m: 'neutral' }], fx: ['set fox_news 1'], go: 'hub' },
    future: {
      lines: [
        { t: 'Mañana... mañana conocerás a una funcionaria sin nombre. «La Notaria». Te ofrecerá un nombre. No será el tuyo. Te quedará grande.', m: 'neutral' },
        { t: 'Y más adelante, cuando todo esté muy oscuro, alguien te dirá: «Nunca te fuiste. Te quedaste dormido dentro de la historia».', m: 'sad' },
        { t: '...Perdona. Se me ha escapado. No debería leerte el titular del final. Pero ya ha pasado, así que no cuenta.', m: 'shock' },
      ],
      fx: ['set fox_future 1', 'set fox_news 1', 'secret s_fox'], go: 'hub',
    },
    future2: { lines: [{ t: '«Una funcionaria sin nombre. Un nombre que queda grande. Y una frase sobre dormirse dentro de una historia.» Eso es todo. No me preguntes más: lo demás aún no ha pasado.', m: 'neutral' }], go: 'hub' },
    bye: { lines: [{ t: 'Vuelve ayer, si puedes. Se está más tranquilo.', m: 'happy' }] },
  },
};

export const snail = {
  who: 'snail',
  entry: [{ if: '!met_snail', go: 'intro' }, { go: 'hub' }],
  nodes: {
    intro: {
      fx: ['set met_snail 1', 'journal characters/snail'],
      lines: [{ t: 'Hola. Me llamo Atajo. Es mi nombre y también mi profesión.', m: 'neutral' }, { t: 'Si quieres llegar rápido a la cañada, ve por mí. Tardaremos lo mismo que por el camino largo. Pero te lo cuento por el camino.', m: 'neutral' }],
      go: 'hub',
    },
    hub: {
      lines: [{ t: '¿Adónde vas? Da igual: llegaremos antes de salir.', m: 'neutral' }],
      choices: [
        { t: '¿Qué hay en la cañada?', go: 'ravine' },
        { t: '¿Cuál es el camino corto?', go: 'short' },
        { t: 'Adiós, Atajo.', go: 'bye' },
      ],
    },
    ravine: { lines: [{ t: 'Un puente. Es muy tímido: sólo existe cuando nadie lo mira. Hay cinco postes; cierra los ojos junto al correcto. Si fallas, vuelves a la entrada. Los puentes se ofenden con lentitud, pero con memoria.', m: 'neutral' }], fx: ['set snail_hint 1'], go: 'hub' },
    short: { lines: [{ t: 'El corto es todo recto, siempre al este. El largo es todo recto, siempre al este. Lo único que cambia es la conversación.', m: 'neutral' }], fx: ['inc snail_short'], branch: [{ if: 'snail_short >= 2', go: 'secret' }], go: 'hub' },
    secret: { lines: [{ t: '...Tres veces ya. Vale, te lo diré: he llegado antes que tú. Estoy en la cañada, ahora mismo. Esto que ves es mi recuerdo de mí.', m: 'happy' }], fx: ['secret s_snail', 'set snail_short 0'], go: 'hub' },
    bye: { lines: [{ t: 'Que te vaya bien. O que te haya ido.', m: 'neutral' }] },
  },
};

const crow = (id) => ({
  who: 'crow',
  entry: [{ go: 'a' }],
  nodes: {
    a: { fx: ['set heard_' + id + ' 1', 'journal characters/crow', 'journal notes/crows'], lines: [{ t: '¡Graaa! Escucha bien, que sólo lo digo una vez (cada vez que preguntes).', m: 'neutral' }, ...CROW_LINES[id].map((t) => ({ t, m: 'neutral' }))], choices: [{ t: 'Repite lo que has dicho.', go: 'a' }, { t: 'Gracias.', go: 'bye' }] },
    bye: { lines: [{ t: 'Graznido.', m: 'neutral' }] },
  },
});
export const crowA = crow('A');
export const crowB = crow('B');
export const crowC = crow('C');

export const root = {
  who: 'root',
  entry: [{ if: 'ring_map', go: 'after' }, { if: 'root_placed', go: 'solved' }, { if: '!met_root', go: 'intro' }, { go: 'hub' }],
  nodes: {
    intro: {
      fx: ['set met_root 1', 'journal characters/root'],
      lines: [
        { t: '...Despacio. Hablo hacia abajo, y tus palabras llegan hacia arriba. Tardan un poco. Ya llegaron las de hace un rato.', m: 'neutral' },
        { t: 'Soy Doña Raíz. Llevo creciendo hacia abajo desde antes de que existiera el suelo. Sé cómo acaba el bosque. No te lo diré: te quitaría el paseo.', m: 'neutral' },
      ],
      go: 'explain',
    },
    explain: {
      lines: [
        { t: 'Esto es lo que necesito, dicho claro. Cinco tocones del bosque guardan cinco semillas: roja, azul, verde, amarilla y violeta. Cada tocón tiene anillos. Cada anillo es un año.', m: 'neutral' },
        { t: 'Cuenta los anillos de cada uno. Luego pon las semillas en mis cinco raíces, ahí delante, de la más JOVEN a la más VIEJA: la izquierda es la de menos años, la derecha la de más.', m: 'neutral' },
        { t: 'Cuando las cinco estén en su sitio, sabré que sabes leer un árbol. Si te equivocas, las semillas vuelven a ti y no pasa nada. Sólo pasa el tiempo, que aquí sobra.', m: 'neutral' },
      ],
      go: 'hub',
    },
    hub: {
      lines: [
        { if: 'seeds_found < 5', t: 'Tienes ahora mismo algunas semillas, pero no las cinco. Faltan tocones por contar.', m: 'neutral' },
        { if: 'seeds_found >= 5', t: 'Tienes las cinco. Mis raíces están ahí delante: cinco huecos redondos. Izquierda, la más joven; derecha, la más vieja.', m: 'happy' },
        { if: 'root_fail >= 1', t: 'Si fallaste: recuerda que el tocón con MENOS anillos es el más joven. Mira la lista de ANILLOS en tu Diario, que lo apuntaste.', m: 'neutral' },
      ],
      choices: [
        { t: 'Explícame otra vez lo que tengo que hacer.', go: 'explain' },
        { t: '¿Dónde están los tocones?', go: 'where' },
        { t: 'Luego vuelvo.', go: 'bye' },
      ],
    },
    where: { lines: [{ t: 'Dos en el Claro, junto a Zorro Ayer. Uno antes del abismo, entre los cuervos. Uno después del abismo. Y el último, a orillas del lago... que sólo lo suelta si le hablas al revés.', m: 'neutral' }], go: 'hub' },
    solved: {
      fx: ['set root_solved 1', 'give ring_map', 'secret s_rings'],
      lines: [
        { t: 'Azul, violeta, verde, roja, amarilla. De uno a cinco años. Sabes contar años, que es más de lo que saben muchos que los cumplen.', m: 'happy' },
        { t: 'Toma el mapa-anillo. Es el dibujo de las vueltas que da este lugar. Y una cosa más: mira hacia arriba, hacia las raíces. Hay una luz colgando.', m: 'neutral' },
        { t: '(Doña Raíz inclina el tronco. Algo cae suavemente: una lámpara de tulipa amarilla, atada a una cuna vacía.)', s: 'narr' },
      ],
      after: ['mem mem_forest_cradle'],
      go: 'after2',
    },
    after2: {
      lines: [
        { t: 'Esa lámpara no es tuya. Tampoco no lo es. Hay cosas que se heredan sin que nadie las deje.', m: 'neutral' },
        { t: 'Baja por mis raíces, al este de la casa, cuando quieras. Ahí empieza lo siguiente. Lleva abrigo: lo siguiente es una ciudad, y las ciudades olvidan por frío.', m: 'neutral' },
      ],
      fx: ['set root_open 1', 'toast Se ha abierto un camino entre las raíces.'],
    },
    after: { lines: [{ t: 'Ya sabes leerme. Baja por las raíces cuando quieras. Yo seguiré aquí. Es lo que mejor se me da: seguir.', m: 'neutral' }] },
    bye: { lines: [{ t: 'Cuando quieras. Aquí el tiempo crece hacia abajo; tienes mucho.', m: 'neutral' }] },
  },
};
