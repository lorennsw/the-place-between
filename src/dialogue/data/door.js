// LA PUERTA — pregunta el nombre. Cierra el capítulo 1. Menciona a "alguien" que le pidió que abriera para este turno.
export default {
  who: 'door',
  entry: [{ if: 'ch1_done', go: 'after' }, { if: '!has.ticket', go: 'locked' }, { go: 'ask' }],
  nodes: {
    locked: {
      fx: ['journal characters/door'],
      lines: [
        { t: 'Buenas. Soy la Puerta. Antes era otra cosa, pero esto da más estabilidad laboral.', m: 'neutral' },
        { t: 'No tengo cerradura. Tengo ranura. Una ranura con forma de ficha de turno. Sin ficha, no hay puerta; sólo hay un marco con mucha personalidad.', m: 'neutral' },
        { if: '!machine_known', t: 'La máquina de turnos está a su derecha. Dicen que es un poco quisquillosa.', m: 'neutral' },
      ],
    },
    ask: {
      fx: ['journal characters/door'],
      lines: [
        { t: 'Una ficha de turno. Número... cero.', m: 'shock' },
        { t: 'Vaya. Hacía mucho que nadie traía un cero.', m: 'neutral' },
        { t: 'Una pregunta de rutina antes de abrir. Es el protocolo. Odio el protocolo, pero me gusta tenerlo.', m: 'neutral' },
        { if: 'meta.namesTried > 0', t: '(La Puerta carraspea.) Me suena su cara. Y su vacío. Creo que ya me contestó, en otra ocasión.', m: 'neutral' },
        { t: '¿Cómo se llama usted?', m: 'neutral' },
      ],
      choices: [
        { t: 'No lo sé.', go: 'idk', fx: ['set name_answer 1', 'emit name_try idk'] },
        { t: 'Me llamo... (inventar uno.)', go: 'fake', fx: ['set name_answer 2', 'emit name_try fake'] },
        { if: 'pip_story >= 1', t: 'El esqueleto del cuento, supongo.', go: 'story', fx: ['set name_answer 3', 'emit name_try story'] },
        { if: 'trust_mim >= 1', t: 'Mim dice que soy su mejor amigo.', go: 'mimname', fx: ['set name_answer 4', 'emit name_try mim'] },
        { t: '(No contestar.)', go: 'silent', fx: ['set name_answer 5', 'emit name_try silence'] },
      ],
    },
    idk: { lines: [{ t: 'Honesto. Eso rara vez se ve.', m: 'neutral' }, { t: 'Casi todos dicen un nombre. Casi ninguno es el suyo. Pase.', m: 'neutral' }], go: 'open' },
    fake: { lines: [{ t: 'Mm. No. Se nota la costura.', m: 'neutral' }, { t: 'Pero no importa. Un nombre inventado también es una manera de pedir que te llamen. Pase.', m: 'neutral' }], go: 'open' },
    story: { lines: [{ t: '...¿Ese? Ese cuento me gusta mucho.', m: 'shock' }, { t: 'Dicen que el final aún no está escrito. Que depende de quién lo cuente. Pase, pase.', m: 'neutral' }], go: 'open' },
    mimname: { lines: [{ t: '¿Su mejor amigo? ¡Qué bien! Qué rápido se hacen los amigos cuando hay prisa.', m: 'neutral' }, { t: 'Hace años que alguien no pregunta por él. Yo mismo le dejé una nota a la entrada. Pase.', m: 'neutral' }], go: 'open' },
    silent: { lines: [{ t: '...', m: 'neutral' }, { t: 'Muy bien. El silencio también es una forma de ser. Aunque es una forma que ocupa menos espacio. Pase.', m: 'neutral' }], go: 'open' },
    open: {
      lines: [
        { t: 'Debo advertirle: detrás de mí todavía no hay nada.', m: 'neutral' },
        { t: 'Están terminando de recordarlo. Un bosque no se recuerda en un día. Pero pase igualmente, pase, que se lo he prometido a alguien.', m: 'neutral' },
        { t: 'No, no puedo decir a quién. Me dio una moneda a cambio de no decirlo. Una de las existentes.', m: 'neutral' },
      ],
      fx: ['sfx door', 'warp 1.2 1.6', 'chapter_done 1'],
    },
    after: {
      lines: [{ t: 'Ya sabe cómo va esto. Detrás de mí, el bosque ha terminado de recordarse. Está algo mojado.', m: 'neutral' }, { t: '¿Quiere volver a pasar? Le pongo el cero otra vez. No es molestia. Es mi trabajo, y también mi afición.', m: 'neutral' }],
      choices: [{ t: 'Sí, abre.', go: 'again' }, { t: 'Todavía no.', go: 'no' }],
    },
    again: { lines: [{ t: 'Pase, pase.', m: 'neutral' }], fx: ['sfx door', 'warp 0.8 1.0', 'zone glade default'] },
    no: { lines: [{ t: 'Cuando quiera. Aquí nadie se va hasta que se acuerda de por qué vino.', m: 'neutral' }] },
  },
};
