// MIM — fantasma. Dice ser el mejor amigo del protagonista. Está desvaneciéndose: mientras el protagonista no lo recuerde, desaparece.
export default {
  who: 'mim',
  entry: [
    { if: '!met_mim', go: 'intro' },
    { if: 'meta.playCount > 1 && !mim_remembers', go: 'again' },
    { go: 'hub' },
  ],
  nodes: {
    intro: {
      fx: ['set met_mim 1', 'journal characters/mim', 'journal places/lobby'],
      lines: [
        { t: '¡¡¡POR FIN!!!', m: 'shock' },
        { t: '¡Has venido! ¡Has venido de verdad! ¡Lo sabía! Se lo dije a todos. Bueno, a nadie. Aquí no hay nadie. Pero se lo dije al aire, que también cuenta.', m: 'happy' },
        { t: '¿Me reconoces? Soy yo. ¡MIM! Tu mejor amigo. El mejor. Sin discusión. No hay concurso, he mirado.', m: 'happy' },
      ],
      choices: [
        { t: 'No te conozco de nada.', go: 'deny', fx: ['set mim_denied 1'] },
        { t: '¿Mim...? Me suena a... nada, la verdad.', go: 'vague', fx: ['inc trust_mim 1'] },
        { t: '¿Eres real?', go: 'real' },
      ],
    },
    deny: {
      lines: [{ t: 'Ya.', m: 'sad' }, { t: 'Claro. Ya. Es la amnesia de recepción, es normal. A todos se les cae algo por el camino.' },
        { t: 'A ti se te ha caído... todo. Pero oye: ¡es un sitio estupendo para empezar! No tienes nada que perder. Literalmente.', m: 'happy' }],
      go: 'explain',
    },
    vague: {
      lines: [{ t: '¿"Nada"? ¡Eso es más que antes!', m: 'happy' }, { t: 'Apúntalo: Mim = nada. Es un comienzo. Los grandes amigos empiezan por nada. O por un bocadillo. Yo empecé por... mm.', m: 'neutral' }, { t: 'Ya me acordaré. Hoy no es el día. Hoy es el día de tenerte aquí.', m: 'happy' }],
      go: 'explain',
    },
    real: {
      lines: [{ t: 'Define "real".' }, { t: 'No, espera, no lo definas. Me da yuyu.', m: 'shock' }, { t: 'Soy lo bastante real como para tener opinión sobre tu postura. Mal alineada, por cierto. Y para estar encantadísimo de verte.', m: 'happy' }],
      go: 'explain',
    },
    explain: {
      lines: [
        { t: 'Esto es el Vestíbulo Olvidado. Una sala de espera. Aquí esperan las cosas que el mundo ha dejado de recordar: sillas, paraguas, nombres... y tú.' },
        { t: '¿Y yo? Yo esperaba. Contigo en la cabeza. ¡Es un trabajo a jornada completa!', m: 'happy' },
        { t: 'Para salir por la Puerta —la de allá arriba, la que flota, qué ordinaria— necesitas una Ficha de Turno. Todo el mundo necesita un turno. Hasta los fantasmas. Yo tengo el 7.000.412. Van por el... ¿cero? Qué lentos.' },
        { t: 'La máquina de turnos está allí, a la derecha. Sólo acepta monedas inexistentes. Lo sé porque lo he intentado con las existentes. Me dio una charla.', m: 'neutral' },
        { t: 'Pregunta por ahí. Hay un taburete con corbata, un esqueletito que no se calla... bueno, ése es el segundo más pesado. Yo voy contigo. Eso sí: si me pisas, me da igual. Pero no lo hagas.', m: 'happy' },
      ],
      fx: ['set mim_follow 1', 'journal notes/machine'],
      after: ['toast Mim te acompañará.'],
    },
    again: {
      fx: ['set mim_remembers 1', 'secret s_mim_again'],
      lines: [
        { t: 'Oye... ¿esto no lo hemos hecho ya?', m: 'shock' },
        { t: 'Esa cara. La del esqueleto que no recuerda a su mejor amigo. Me suena. Me suena MUCHÍSIMO.', m: 'neutral' },
        { t: 'No me hagas caso. Aquí no pasa el tiempo, los días se mezclan. Pero hoy me ha dado un escalofrío bonito.', m: 'happy' },
        { t: '(Mim se calla un segundo y te mira las manos.)', s: 'narr' },
        { t: 'Bueno. Qué. ¿Empezamos?', m: 'happy' },
      ],
      go: 'hub',
    },
    hub: {
      lines: [{ if: 'trust_mim < 2', t: '¿Qué pasa, colega?', m: 'happy' }, { if: 'trust_mim >= 2', t: 'Dime, tú. Siempre me gusta que me pregunten cosas. Es casi lo mismo que ser recordado.', m: 'happy' }],
      choices: [
        { t: '¿Dónde estamos exactamente?', go: 't_place' },
        { t: '¿Qué eres tú?', go: 't_ghost' },
        { t: '¿De qué nos conocemos?', go: 't_past' },
        { if: 'met_pip', t: 'Pip dice que salgo en un cuento.', go: 't_pip' },
        { if: 'has.button', t: 'He encontrado esto. ¿Te dice algo?', go: 't_button' },
        { if: 'helped_the_merchant && !mim_null_talk', t: 'Mr. Null me ha dado una moneda.', go: 't_null' },
        { t: 'Nada. Sólo saludaba.', go: 'bye' },
      ],
    },
    t_place: {
      lines: [{ t: 'Es un lugar de paso. Pero de paso lento. Tan lento que algunos se instalan.' }, { t: 'Hay más sitios más allá de la Puerta. Un bosque, creo. Una ciudad que se olvidó a sí misma. Yo no he ido. Nunca he tenido turno.', m: 'sad' }, { t: '(Pausa.)', s: 'narr' }, { t: 'Siempre pensé que lo mejor era esperarte aquí. Por si venías.', m: 'neutral' }],
      go: 'hub',
    },
    t_ghost: {
      lines: [{ t: 'Un fantasma. De los de verdad. No de los que asustan, de los que sobran.', m: 'happy' }, { t: 'Los fantasmas somos lo que queda cuando alguien te recuerda... pero tú no te puedes ir. Algo así. Es complicado. Es como una deuda pero amable.' }, { t: 'Los esqueletos, en cambio... bueno. Vosotros sois los que nadie recuerda ya. Sin ofender.', m: 'shock' }],
      fx: ['inc mim_knows_rule 1'], go: 'hub',
    },
    t_past: {
      branch: [{ if: 'mem.mem_mim_bunk', go: 't_past2' }],
      lines: [{ t: 'Nos conocimos... ¡en unas literas! Tú arriba, yo abajo. Compartíamos una linterna y una manta. Nunca las devolvimos.', m: 'happy' },
        { t: 'Nos reíamos tanto que la gente decía «chist» desde lejos. Y nos reíamos más. Era lo mejor.', m: 'happy' }],
      after: ['inc trust_mim 1', 'mem mem_mim_bunk'], go: 'hub',
    },
    t_past2: { lines: [{ t: 'No me hagas repetirlo, que me emociono y se me ve el techo a través.', m: 'sad' }], go: 'hub' },
    t_pip: {
      lines: [{ t: '¿Pip? ¡Pip es un sol! Un sol pequeño y OBSESIVO con un cuento.', m: 'happy' }, { t: '¿Que sales en un cuento? Ja. Pues claro que sales. Sales en todos. ¡Eres muy salible!', m: 'happy' },
        { t: '...¿Qué dice que hago yo en ese cuento?', m: 'neutral' }],
      choices: [{ if: 'pip_story >= 2', t: 'Dice que eres un fantasma muy pesado.', go: 't_pip2' }, { t: 'No lo sé aún.', go: 'hub' }],
    },
    t_pip2: {
      lines: [{ t: '...¿Muy pesado?', m: 'shock' }, { t: 'Vale. Vale, vale. ¿Dice también que me quieres mucho?', m: 'happy' }, { t: 'Ah, no. No dice eso. Ya, ya. Bueno. Se lo recordaré yo, por si acaso.', m: 'neutral' }],
      fx: ['inc trust_mim 1'], go: 'hub',
    },
    t_button: {
      lines: [{ t: '(Mim mira el botón. Algo en su cara translúcida se queda muy quieto.)', s: 'narr' }, { t: 'No.', m: 'neutral' }, { t: 'Ni idea. Será de alguien. Hay muchos botones por aquí. Es un sitio donde se pierden botones.', m: 'sad' },
        { t: 'Guárdalo, ¿vale? Pásalo bien con él.', m: 'neutral' }],
      fx: ['set mim_saw_button 1', 'inc trust_mim 1'], go: 'hub',
    },
    t_null: {
      lines: [{ t: '¿Una moneda que no existe? ¡Qué cosa más elegante!', m: 'happy' }, { t: 'Sólo te digo: Mr. Null no hace regalos. Hace préstamos que no existen. Que tampoco se pagan, así que... ¡están bien!', m: 'neutral' }],
      fx: ['set mim_null_talk 1'], go: 'hub',
    },
    bye: { lines: [{ t: '¡Pues hola! Hola, hola, hola. ¡Qué bien tenerte de vuelta!', m: 'happy' }] },
  },
};
