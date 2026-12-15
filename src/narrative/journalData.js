// Diario: personajes, lugares y notas. `text(state, meta)` permite que una entrada crezca con el progreso.
import { RINGS, SEED_ORDER, CROW_LINES } from '../dialogue/data/forest.js';
import { CITIZENS } from '../dialogue/data/city.js';
const t = (...parts) => parts.filter(Boolean).join('\n\n');
export const JOURNAL = {
  characters: {
    mim: { title: 'MIM', text: (S) => t('Un fantasma que dice ser mi mejor amigo. No lo recuerdo. Habla mucho, flota un poco, y mira mis manos como si esperase que sostuvieran algo.', S.get('trust_mim') >= 1 && 'Me ha contado cosas que quieren ser un recuerdo. A ratos se calla antes de terminar una frase.', S.hasMemory('mem_mim_bunk') && 'Dice que compartíamos una litera. No encaja con lo que vi en la lámpara.', S.get('mim_saw_button') && 'Cuando le enseñé el botón de pijama se quedó quieto. Mintió al decir que no le sonaba. Ahora sé que sabe más.') },
    pip: { title: 'PIP', text: (S) => t('Un esqueletito que sostiene que yo salgo en un cuento que le contaban de pequeño. Es curioso, inocente y muy hablador.', S.get('pip_story') >= 1 && 'El cuento empieza igual que mi despertar: la silla, la lámpara, la puerta, y la frase de la piel.', S.get('pip_story') >= 2 && 'En el cuento hay un fantasma pesado que dice ser el mejor amigo del esqueleto. Y una señora muy alta cuya parte Pip no recuerda.') },
    gerald: { title: 'GERALD', text: () => 'Un taburete con corbata. Funcionario de la Cola «desde antes de ser silla». Tiene un código moral estricto: no ceder el sitio.' },
    null: { title: 'MR. NULL', text: (S) => t('Una bruja de sombrero morado y escoba, con un ∅ en vez de nombre. Vende objetos que no existen, con garantía, que tampoco existe.', S.get('helped_the_merchant') && 'Le devolví su sello. Me pagó con una moneda inexistente, una promesa vaga sobre «el martes» y un consejo sobre árboles.') },
    tall: { title: 'LA ALTA', text: (S) => t('Una figura muy alta y quieta, de abrigo largo, lejos, al otro lado de las ventanas. Siempre me mira. Nunca se mueve... mientras yo la miro.', S.get('tall_vanished') && 'Cuando la miré demasiado tiempo desapareció. No se fue enfadada. Más bien como quien se aparta para no molestar.') },
    door: { title: 'LA PUERTA', text: () => 'Una puerta que flota en el Vestíbulo. Habla. Antes era otra cosa; dice que esto da más estabilidad laboral. Pregunta nombres.' },
    fox: { title: 'ZORRO AYER', text: (S) => t('Un zorro reportero del «Diario del Día Anterior». Escribe las noticias antes o después de que pasen, según cuánto corra.', S.get('fox_future') && 'Me adelantó dos titulares: una funcionaria sin nombre que me ofrecerá un nombre que no es mío, y una frase sobre quedarse dormido dentro de una historia.') },
    snail: { title: 'ATAJO', text: () => 'Un caracol que es su propio atajo. El camino corto y el largo duran lo mismo; sólo cambia la conversación. Dice que el puente sólo existe si no lo miras.' },
    crow: { title: 'LOS CUERVOS DEL REVÉS', text: (S) => t('Tres cuervos que cuelgan boca abajo. Dos mienten en todo; uno dice siempre la verdad. Ver la nota LOS CUERVOS para lo que ha dicho cada uno.', S.get('bridge_done') && 'Resultó que se podía deducir. Qué cosa más rara: pensar sirve.') },
    root: { title: 'DOÑA RAÍZ', text: (S) => t('Un árbol anciano que habla hacia abajo y crece al revés. Sabe cómo acaba el bosque, pero no lo cuenta «para no quitarme el paseo».', S.get('root_solved') && 'Le leí el árbol del revés: azul, verde, rojo. Me dio un mapa-anillo y una lámpara que no es mía. Tampoco no lo es.') },
    notary: { title: 'LA NOTARIA', text: (S) => t('Una funcionaria con bombín y sin cara. Registra nombres en un libro enorme. «Lo dicho no consta; sólo consta lo escrito.»', S.get('pase_given') && 'Selló mi pase al ver el registro en regla.', S.get('name_choice') === 'accepted' && 'Me ofreció un nombre prestado, «EUSEBIO». Lo acepté. Me queda grande.', S.get('name_choice') === 'refused' && 'Me ofreció un nombre prestado, «EUSEBIO». No era mío: lo rechacé.', S.get('name_in_registry') && 'Le susurré «TEO» a la fuente y ella lo apuntó. Ahora consta... y lo que consta, se archiva.') },
    merchant: { title: 'LA MERCADERA', text: (S) => t('Compra recuerdos y vende olvidos. Dice que la ciudad se alimenta de lo que se vende.', S.get('ticket_bought') && 'Le vendí un recuerdo por una entrada para el teatro.') },
    casi: { title: 'LAS HERMANAS CASI', text: (S) => t('Dos gemelas, una dorada y otra azul, que discuten por un recuerdo: la tarde de los limones. Cada una jura que es suyo.', S.get('casi_resolved') && 'Presté un recuerdo mío: ahora lo recuerdan las dos igual.', S.get('casi_side') && S.get('casi_side') !== 'shared' && 'Di la razón a una. La otra se ha vuelto casi transparente.') },
    orfeo: { title: 'ORFEO', text: (S) => t('Relojero ciego. Dice que un reloj no mide el tiempo, sino cuánto hace que te olvidaron.', S.get('orfeo_gift') && 'Me dio un reloj parado a las 3:10. «Sabrás qué hacer con él.»') },
    gbc: { title: 'PIXEL', text: () => 'Un esqueleto de cuatro tonos de verde, escondido en la Sala Blanca. Viene de una memoria «que cabe en un bolsillo».' },
  },
  places: {
    awakening: { title: 'LA HABITACIÓN', text: () => 'Una habitación sin suelo debajo, ni cielo encima. Una silla, una lámpara, una puerta. En el suelo hay una marca rectangular donde debió de haber una cama.' },
    lobby: { title: 'EL VESTÍBULO OLVIDADO', text: () => 'Una sala de espera que flota en el vacío. Aquí esperan las cosas que el mundo ha dejado de recordar. Hay una recepción sin recepcionista, una máquina de turnos y una puerta flotante.' },
    annex: { title: 'OBJETOS PERDIDOS', text: () => 'La tienda de Mr. Null, al este del Vestíbulo. Estanterías llenas de cosas que no existen. Huele a martes.' },
    glade: { title: 'EL CLARO COLGANTE', text: () => 'Una copa de árbol flotante, verde y blanda. Los troncos cuelgan del «cielo» con las raíces al aire. Hay tres tocones con cinta de color: rojo, azul y verde.' },
    ravine: { title: 'LA CAÑADA DEL REVÉS', text: (S) => t('Un abismo con tres postes de colores en la orilla y un tronco con tres cuervos al revés.', S.get('bridge_done') && 'El puente aparece si cierras los ojos junto al poste correcto. Después queda a medias, parpadeando, como si le diese vergüenza ser visto.') },
    lake: { title: 'EL LAGO-CIELO', text: (S) => t('Un lago que es un cielo. Enseña luces de colores y hay que repetirlas AL REVÉS pisando los discos de la orilla. Cada vez enseña una secuencia nueva.', S.get('lake_solved') && 'Resuelto: el lago me dio el último tocón.') },
    root: { title: 'CASA DE DOÑA RAÍZ', text: () => 'Un claro con un árbol enorme del revés, una cuna de corteza vacía y un camino entre las raíces que baja a algún sitio con olor a ciudad.' },
    plaza: { title: 'PLAZA DEL REGISTRO', text: () => 'El corazón de Olvidanza: un mostrador, una fuente que guarda nombres y una cola de vecinos con la etiqueta en blanco. Al este, el mercado. Al oeste, la Calle de los Relojes. Al norte, el teatro.' },
    market: { title: 'MERCADO DE RECUERDOS', text: () => 'Puestos con frascos que brillan: cada uno es la tarde de alguien. Aquí se compran recuerdos y se venden olvidos.' },
    clocks: { title: 'CALLE DE LOS RELOJES', text: () => 'Una calle de relojes de pie parados. El taller de Orfeo, al fondo.' },
    theater: { title: 'TEATRO SIN OBRA', text: () => 'Un teatro vacío con función permanente. El programa pone «Reparto: tú».' },
    quiet: { title: 'LA SALA BLANCA', text: () => 'Una habitación escondida tras una pared que «no cargó». No hay música. No hay ruido. Sólo mis pasos y un dibujo.' },
  },
  notes: {
    machine: { title: 'MÁQUINA DE TURNOS', text: () => 'Sólo acepta monedas inexistentes. Las existentes las devuelve con un sermón de tres partes. Necesito una de las otras.' },
    rings: { title: 'ANILLOS Y SEMILLAS', text: (S) => t('Doña Raíz quiere las cinco semillas en sus raíces, de la MÁS JOVEN a la MÁS VIEJA. Un anillo = un año; menos anillos = más joven.', ...['rojo', 'azul', 'verde', 'amarillo', 'violeta'].map((c) => S.get('ring_' + c) ? `Tocón ${c.toUpperCase()}: ${RINGS[c]} anillos.` : `Tocón ${c.toUpperCase()}: sin contar todavía.`), S.get('seeds_found') >= 5 && 'Orden de menos a más años: ' + SEED_ORDER.map((c) => c.toUpperCase()).join(' → ') + '.') },
    crows: { title: 'LOS CUERVOS', text: (S) => t('Postes (de norte a sur): VERDE, AMARILLO, AZUL, VIOLETA, ROJO. Dos cuervos mienten en todo; uno dice la verdad. Si me equivoco de poste, vuelvo a la entrada.', ...['A', 'B', 'C'].map((c) => S.get('heard_' + c) ? `Cuervo ${c}: «${CROW_LINES[c].join(' ')}»` : `Cuervo ${c}: aún no lo he escuchado.`)) },
    registry: { title: 'EL REGISTRO DE NOMBRES', text: (S) => {
      const who = { baker: 'la panadera', lamp: 'el farolero', sew: 'la costurera', kid: 'el niño', tuner: 'el afinador' };
      return t('Cinco vecinos sin nombre y cinco nombres: AURELIO, BRUNA, CASIMIRO, DALIA, ELOY. Hay que asignarlos en el libro del mostrador. Un error rechaza el conjunto. Sólo vale lo ESCRITO.',
        'VECINOS: ' + CITIZENS.map((c) => who[c.id]).join(', ') + '.',
        S.get('clue_board') && '· TABLÓN: el nombre más corto es del más pequeño; el más largo, del que llega más alto.',
        S.get('cit_tuner') && '· AFINADOR: «Mi nombre no es corto. Tampoco el más largo.»',
        S.get('cit_sew') && '· COSTURERA: perdió el dedal; lo llevaba grabado.',
        S.get('clue_flower') && '· CARTEL DEL PAN: «amasado por quien lleva nombre de flor».',
        S.get('clue_thimble') && '· CALLE DE LOS RELOJES: un dedal grabado con una «B», de la costurera.',
        S.get('clue_tuner') && '· ORFEO: el nombre del afinador tiene siete letras.',
        S.get('gossip_gerald') && '· GERALD dijo que la costurera es Dalia (lo dicho no consta: probablemente falso).',
        S.get('paid_urgent') && '· Pagué un recuerdo a Gerald por los nombres. No lo recuerdo. Eso es lo malo.',
        S.get('fountain_hint') && '· La fuente de la plaza guarda lo que se le susurra: quizá un nombre tachado.');
    } },
    casi_note: { title: 'LA TARDE DE LOS LIMONES', text: (S) => t('Las Casi discuten sobre quién pelaba los limones. Cada una cuenta su versión y ambas suenan sinceras.', 'Opciones: darle la razón a una (la otra se desdibuja), o prestar un recuerdo mío para que las dos lo vean igual (no vuelve).') },
    clocks_note: { title: 'LAS TRES Y DIEZ', text: () => 'Los cinco relojes de la calle marcan las 3:10. Orfeo dijo que es la hora en que alguien dejó de acordarse de alguien que le quiere... y que ya no puede esperar mucho más.' },
    ticket: { title: 'FICHA DE TURNO Nº 0', text: () => 'Mim dijo que hacía mil años que no se veía un cero. Me pregunto por qué me tocó justo ése.' },
  },
};
export const JOURNAL_ORDER = { characters: ['mim', 'pip', 'gerald', 'null', 'tall', 'door', 'gbc', 'fox', 'snail', 'crow', 'root', 'notary', 'merchant', 'casi', 'orfeo'], places: ['awakening', 'lobby', 'annex', 'quiet', 'glade', 'ravine', 'lake', 'root', 'plaza', 'market', 'clocks', 'theater'], notes: ['machine', 'ticket', 'rings', 'crows', 'registry', 'casi_note', 'clocks_note'] };
