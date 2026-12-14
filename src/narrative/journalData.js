// Diario: personajes, lugares y notas. `text(state, meta)` permite que una entrada crezca con el progreso.
const t = (...parts) => parts.filter(Boolean).join('\n\n');
export const JOURNAL = {
  characters: {
    mim: { title: 'MIM', text: (S) => t('Un fantasma que dice ser mi mejor amigo. No lo recuerdo. Habla mucho, flota un poco, y mira mis manos como si esperase que sostuvieran algo.', S.get('trust_mim') >= 1 && 'Me ha contado cosas que quieren ser un recuerdo. A ratos se calla antes de terminar una frase.', S.hasMemory('mem_mim_bunk') && 'Dice que compartíamos una litera. No encaja con lo que vi en la lámpara.', S.get('mim_saw_button') && 'Cuando le enseñé el botón de pijama se quedó quieto. Mintió al decir que no le sonaba. Ahora sé que sabe más.') },
    pip: { title: 'PIP', text: (S) => t('Un esqueletito que sostiene que yo salgo en un cuento que le contaban de pequeño. Es curioso, inocente y muy hablador.', S.get('pip_story') >= 1 && 'El cuento empieza igual que mi despertar: la silla, la lámpara, la puerta, y la frase de la piel.', S.get('pip_story') >= 2 && 'En el cuento hay un fantasma pesado que dice ser el mejor amigo del esqueleto. Y una señora muy alta cuya parte Pip no recuerda.') },
    gerald: { title: 'GERALD', text: () => 'Un taburete con corbata. Funcionario de la Cola «desde antes de ser silla». Tiene un código moral estricto: no ceder el sitio.' },
    null: { title: 'MR. NULL', text: (S) => t('Una bruja de sombrero morado y escoba, con un ∅ en vez de nombre. Vende objetos que no existen, con garantía, que tampoco existe.', S.get('helped_the_merchant') && 'Le devolví su sello. Me pagó con una moneda inexistente, una promesa vaga sobre «el martes» y un consejo sobre árboles.') },
    tall: { title: 'LA ALTA', text: (S) => t('Una figura muy alta y quieta, de abrigo largo, lejos, al otro lado de las ventanas. Siempre me mira. Nunca se mueve... mientras yo la miro.', S.get('tall_vanished') && 'Cuando la miré demasiado tiempo desapareció. No se fue enfadada. Más bien como quien se aparta para no molestar.') },
    door: { title: 'LA PUERTA', text: () => 'Una puerta que flota en el Vestíbulo. Habla. Antes era otra cosa; dice que esto da más estabilidad laboral. Pregunta nombres.' },
    gbc: { title: 'PIXEL', text: () => 'Un esqueleto de cuatro tonos de verde, escondido en la Sala Blanca. Viene de una memoria «que cabe en un bolsillo».' },
  },
  places: {
    awakening: { title: 'LA HABITACIÓN', text: () => 'Una habitación sin suelo debajo, ni cielo encima. Una silla, una lámpara, una puerta. En el suelo hay una marca rectangular donde debió de haber una cama.' },
    lobby: { title: 'EL VESTÍBULO OLVIDADO', text: () => 'Una sala de espera que flota en el vacío. Aquí esperan las cosas que el mundo ha dejado de recordar. Hay una recepción sin recepcionista, una máquina de turnos y una puerta flotante.' },
    annex: { title: 'OBJETOS PERDIDOS', text: () => 'La tienda de Mr. Null, al este del Vestíbulo. Estanterías llenas de cosas que no existen. Huele a martes.' },
    quiet: { title: 'LA SALA BLANCA', text: () => 'Una habitación escondida tras una pared que «no cargó». No hay música. No hay ruido. Sólo mis pasos y un dibujo.' },
  },
  notes: {
    machine: { title: 'MÁQUINA DE TURNOS', text: () => 'Sólo acepta monedas inexistentes. Las existentes las devuelve con un sermón de tres partes. Necesito una de las otras.' },
    ticket: { title: 'FICHA DE TURNO Nº 0', text: () => 'Mim dijo que hacía mil años que no se veía un cero. Me pregunto por qué me tocó justo ése.' },
  },
};
export const JOURNAL_ORDER = { characters: ['mim', 'pip', 'gerald', 'null', 'tall', 'door', 'gbc'], places: ['awakening', 'lobby', 'annex', 'quiet'], notes: ['machine', 'ticket'] };
