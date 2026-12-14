// GERALD — taburete funcionario. Absurdo puro con una pista de puzle.
export default {
  who: 'gerald',
  entry: [{ if: '!met_gerald', go: 'intro' }, { go: 'hub' }],
  nodes: {
    intro: {
      fx: ['set met_gerald 1', 'journal characters/gerald'],
      lines: [
        { t: 'Silencio en la cola, por favor.', m: 'neutral' },
        { t: '...Perdón. No es una cola. Es una costumbre.', m: 'neutral' },
        { t: 'Gerald. Funcionario de la Cola. Llevo en esta cola desde antes de ser silla.', m: 'neutral' },
        { t: 'Antes era otra cosa. Un taburete, supongo. No tengo la documentación.', m: 'sad' },
      ],
      go: 'hub',
    },
    hub: {
      lines: [{ t: '¿Trámite, queja o simple admiración?', m: 'neutral' }],
      choices: [
        { t: 'Trámite. ¿Cómo salgo de aquí?', go: 'how' },
        { if: 'helped_the_merchant < 1', t: 'Busco algo que perdió Mr. Null. Un sello.', go: 'stamp' },
        { t: '¿Puedo sentarme en ti?', go: 'sit' },
        { t: 'Admiración.', go: 'admire' },
        { t: 'Nada. Gracias, Gerald.', go: 'bye' },
      ],
    },
    how: {
      lines: [{ t: 'Para salir por la Puerta se necesita un turno. Para tener turno hace falta una ficha. Para tener una ficha, una moneda.', m: 'neutral' }, { t: 'Para tener la moneda... bueno. Eso ya no es de mi departamento. Eso es del señor del este.', m: 'neutral' }, { t: 'Pero no se lo he dicho yo. Yo no he dicho nada. Ni siquiera estoy aquí. Estoy esperando.', m: 'sad' }],
      go: 'hub',
    },
    stamp: {
      lines: [{ t: 'Ah, el sello. Lo vi. Se escondió por el rincón de la mesita, al sureste. Es un sello muy tímido.', m: 'neutral' },
        { t: 'Mi consejo profesional: no lo mires. Cuando le miras, desaparece. Cuando le das la espalda... ahí está. Siempre ha sido así con los funcionarios, a decir verdad.', m: 'neutral' }],
      fx: ['set gerald_hint 1'], go: 'hub',
    },
    sit: {
      lines: [{ t: 'No.', m: 'neutral' }, { t: 'Si me sientas, pierdo el puesto. Y el puesto es lo único que tengo. Aparte de la corbata.', m: 'sad' }],
      choices: [{ t: 'Me siento igual.', go: 'sit2' }, { t: 'Vale, vale. Perdona.', go: 'hub' }],
    },
    sit2: {
      lines: [{ t: '...', m: 'shock' }, { t: 'Se lo advierto: constará en acta.', m: 'shock' }],
      fx: ['emit sit_gerald'],
    },
    admire: { lines: [{ t: 'Gracias. Nadie lo había hecho nunca. Voy a quedármelo y no devolvérselo.', m: 'happy' }], go: 'hub' },
    bye: { lines: [{ t: 'Que tenga un trámite excelente.', m: 'neutral' }] },
  },
};
