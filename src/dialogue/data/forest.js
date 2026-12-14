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
        { t: '¿Qué es esto de los árboles del revés?', go: 'trees' },
        { t: '¿Cómo cruzo la cañada?', go: 'ravine' },
        { if: '!fox_future', t: 'Dame la noticia de mañana.', go: 'future' },
        { if: 'fox_future', t: 'Repite la noticia de mañana.', go: 'future2' },
        { t: 'Luego.', go: 'bye' },
      ],
    },
    trees: { lines: [{ t: 'Aquí el suelo es la copa. Crecen hacia abajo porque alguien, hace mucho, les pidió que miraran lo que olvidamos. Y lo que olvidamos está debajo.', m: 'neutral' }, { t: 'Cuenta los anillos de los tocones. Y recuerda: aquí se lee de dentro hacia fuera. Como las cartas que no se mandan.', m: 'happy' }], fx: ['set fox_news 1'], go: 'hub' },
    ravine: { lines: [{ t: 'Al este está la Cañada del Revés. Hay tres cuervos que te dirán dónde está el puente. Mienten dos. Los cuervos, digo. El puente no miente; sólo es tímido.', m: 'neutral' }, { t: 'Un consejo de prensa: el que dice la verdad es el que se avergüenza y lo susurra. «Mentira», dice, bajito. Como pidiendo perdón.', m: 'happy' }], fx: ['set fox_news 1'], go: 'hub' },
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
    ravine: { lines: [{ t: 'Un puente. Es muy tímido: sólo existe cuando nadie lo mira. Si quieres cruzar, cierra los ojos junto al poste correcto. Y no mires atrás. Los puentes se ofenden.', m: 'neutral' }], fx: ['set snail_hint 1'], go: 'hub' },
    short: { lines: [{ t: 'El corto es todo recto, siempre al este. El largo es todo recto, siempre al este. Lo único que cambia es la conversación.', m: 'neutral' }], fx: ['inc snail_short'], branch: [{ if: 'snail_short >= 2', go: 'secret' }], go: 'hub' },
    secret: { lines: [{ t: '...Tres veces ya. Vale, te lo diré: he llegado antes que tú. Estoy en la cañada, ahora mismo. Esto que ves es mi recuerdo de mí.', m: 'happy' }], fx: ['secret s_snail', 'set snail_short 0'], go: 'hub' },
    bye: { lines: [{ t: 'Que te vaya bien. O que te haya ido.', m: 'neutral' }] },
  },
};

const crow = (id, lines, extra = []) => ({
  who: 'crow',
  entry: [{ go: 'a' }],
  nodes: { a: { fx: ['set heard_' + id + ' 1', 'journal characters/crow'], lines: [...lines, ...extra], choices: [{ t: 'Repite la pista.', go: 'a' }, { t: 'Gracias.', go: 'bye' }] }, bye: { lines: [{ t: 'Graznido.', m: 'neutral' }] } },
});
export const crowA = crow('A', [
  { t: '¡Graaa! ¡Yo lo vi! El puente está junto al poste VERDE. Absolutamente seguro. Lo juro por mis plumas, que están al revés.', m: 'neutral' },
]);
export const crowB = crow('B', [
  { t: 'Eh... graaa. El puente está junto al poste ROJO.', m: 'neutral' },
  { t: '(Añade en voz bajísima, mirando al suelo:) ...mentira.', s: 'narr' },
], [{ fx: ['secret s_crow_hint'], t: '(Lo ha dicho como quien pide perdón por decir la verdad.)', s: 'narr' }]);
export const crowC = crow('C', [
  { t: '¡Craaa! ¡El AZUL! ¡Es el azul! Tengo muy buena memoria... de lo que no ha pasado todavía. Que es lo mismo.', m: 'neutral' },
]);

export const root = {
  who: 'root',
  entry: [{ if: 'ring_map', go: 'after' }, { if: '!met_root', go: 'intro' }, { go: 'hub' }],
  nodes: {
    intro: {
      fx: ['set met_root 1', 'journal characters/root'],
      lines: [
        { t: '...Despacio. Hablo hacia abajo, y tus palabras llegan hacia arriba. Tardan un poco. Ya llegaron las de hace un rato.', m: 'neutral' },
        { t: 'Soy Doña Raíz. Llevo creciendo hacia abajo desde antes de que existiera el suelo. Sé cómo acaba el bosque. No te lo diré: te quitaría el paseo.', m: 'neutral' },
        { t: 'Tienes la mirada de quien perdió algo importante dentro de una nana. Eso se arregla. Pero primero, demuéstrame que sabes leer un árbol.', m: 'neutral' },
      ],
      go: 'hub',
    },
    hub: {
      lines: [{ if: '!rings_seen', t: 'Los tocones del Claro guardan la respuesta. Cuéntales los anillos. Cada uno tiene los suyos.', m: 'neutral' }, { if: 'rings_seen', t: 'Dime. Cuando un árbol crece hacia abajo, los años se leen de dentro hacia fuera: hay que empezar por el que menos anillos tiene.', m: 'neutral' }],
      choices: [
        { t: 'Estoy listo. Pregúntame.', go: 'q1' },
        { t: 'Todavía no he contado los anillos.', go: 'notyet' },
        { t: 'Luego vuelvo.', go: 'bye' },
      ],
    },
    notyet: { lines: [{ t: 'Pues ve. Rojo, azul y verde. Un tocón por color, esparcidos por el Claro. Yo no me muevo. Ese es mi mérito.', m: 'neutral' }] },
    q1: { lines: [{ t: 'Primera pregunta: ¿qué tocón empieza la lectura? El de menos anillos.', m: 'neutral' }], choices: [{ t: 'El tocón rojo.', go: 'w1' }, { t: 'El tocón azul.', go: 'q2' }, { t: 'El tocón verde.', go: 'w1' }] },
    w1: { lines: [{ t: 'No. Ese tiene más años de los que aparenta. Los árboles mienten con la corteza. Otra vez.', m: 'neutral' }], go: 'q1' },
    q2: { lines: [{ t: 'Bien. El joven abre la frase. ¿Y quién la sigue?', m: 'neutral' }], choices: [{ t: 'El tocón rojo.', go: 'w2' }, { t: 'El tocón verde.', go: 'q3' }, { t: 'El tocón azul otra vez.', go: 'w2' }] },
    w2: { lines: [{ t: 'Ese ya hablamos de él, o aún no. Piensa en los anillos, no en los colores.', m: 'neutral' }], go: 'q2' },
    q3: { lines: [{ t: 'Muy bien. Queda el último. El que más historia guarda. ¿Cuál es?', m: 'neutral' }], choices: [{ t: 'El tocón azul.', go: 'w3' }, { t: 'El tocón rojo.', go: 'solved' }, { t: 'El tocón verde.', go: 'w3' }] },
    w3: { lines: [{ t: 'Ya lo habías dicho. Los árboles no se repiten; sólo se prolongan.', m: 'neutral' }], go: 'q3' },
    solved: {
      fx: ['set root_solved 1', 'give ring_map', 'secret s_rings'],
      lines: [
        { t: 'Azul, verde, rojo. De lo joven a lo viejo. Sabes leer del revés. Es lo único que importa en este bosque... y en algún otro sitio que todavía no has visitado.', m: 'happy' },
        { t: 'Toma el mapa-anillo. Es el dibujo de las vueltas que da este lugar. Y una cosa más: mira hacia arriba, hacia las raíces. Hay una luz colgando.', m: 'neutral' },
        { t: '(Doña Raíz inclina el tronco. Algo cae suavemente: una lámpara de tulipa amarilla, atada a una cuna vacía.)', s: 'narr' },
      ],
      after: ['mem mem_forest_cradle'],
      go: 'after2',
    },
    after2: {
      lines: [
        { t: 'Esa lámpara no es tuya. Tampoco no lo es. Hay cosas que se heredan sin que nadie las deje.', m: 'neutral' },
        { t: 'Baja por mis raíces, al sur de la casa, cuando quieras. Ahí empieza lo siguiente. Lleva abrigo: lo siguiente es una ciudad, y las ciudades olvidan por frío.', m: 'neutral' },
      ],
      fx: ['set root_open 1', 'toast Se ha abierto un camino entre las raíces.'],
    },
    after: { lines: [{ t: 'Ya sabes leerme. Baja por las raíces cuando quieras. Yo seguiré aquí. Es lo que mejor se me da: seguir.', m: 'neutral' }] },
    bye: { lines: [{ t: 'Cuando quieras. Aquí el tiempo crece hacia abajo; tienes mucho.', m: 'neutral' }] },
  },
};
