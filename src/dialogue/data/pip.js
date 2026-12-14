// PIP — pequeño esqueleto. Cree que el protagonista sale en un cuento que le contaban. Cada tramo del cuento coincide con la verdad.
export default {
  who: 'pip',
  entry: [{ if: '!met_pip', go: 'intro' }, { go: 'hub' }],
  nodes: {
    intro: {
      fx: ['set met_pip 1', 'journal characters/pip'],
      lines: [
        { t: '¡Shh! ¡No te muevas! Estaba intentando que no me vieras.', m: 'shock' },
        { t: '...Vale, ya puedes. Es que me da vergüenza hablar con gente famosa.', m: 'happy' },
      ],
      choices: [{ t: '¿Famosa?', go: 'fame' }, { t: 'Soy nuevo. No sé de qué me hablas.', go: 'fame' }],
    },
    fame: {
      lines: [
        { t: 'Tú. Eres tú. El del cuento. Tienes la misma cara. Bueno, la misma calavera. Bueno... todos tenemos la misma, pero tú la llevas MEJOR.', m: 'happy' },
        { t: 'Mira, escucha. Me lo sé de memoria. Me lo contaban cuando era pequeño. (Bueno, sigo siendo pequeño. Aquí no se crece. Es lo peor.)', m: 'neutral' },
        { t: 'Había una vez un esqueletito que se despertaba en una habitación sin nada. Sólo una silla, una lámpara y una puerta.', m: 'neutral' },
        { t: '(Algo se tensa dentro de tu caja torácica.)', s: 'narr' },
        { t: 'Y cuando se levantaba, miraba sus manos y decía...', m: 'neutral' },
        { t: '«Qué raro... juraría que ayer tenía piel.»', m: 'happy' },
        { t: '(Pip lo dice con tu misma entonación exacta.)', s: 'narr' },
      ],
      after: ['set pip_story 1', 'mem mem_pip_story'],
      choices: [{ t: '¿Quién te contaba ese cuento?', go: 'who' }, { t: '(Quedarte callado un momento.)', go: 'silence' }],
    },
    who: {
      lines: [{ t: 'No me acuerdo de la cara. Sólo de la voz. Era una voz de abuela. Olía a lavanda.', m: 'neutral' }, { t: 'Lo contaba por las noches, cuando había que estar quieto. Y yo me estaba quieto. Era lo único que sabía hacer bien.', m: 'sad' }],
      go: 'help',
    },
    silence: {
      lines: [{ t: '...¿Estás bien? Se te ha puesto la calavera de un blanco más blanco.', m: 'shock' }, { t: 'No pasa nada. Pasa mucho, pero no pasa nada. Es lo que decía la voz.', m: 'neutral' }],
      go: 'help',
    },
    help: {
      lines: [
        { t: 'Oye, si buscas cosas raras... el señor Null ha abierto la tienda. Está por la puerta del este. Siempre abre justo cuando cierra.', m: 'happy' },
        { t: 'Mi hermano dice que vende cosas que no existen y que es mentira. Yo no tengo hermano. Pero dice.', m: 'neutral' },
      ],
      fx: ['set annex_open 1', 'toast La reja del este está abierta.'],
      go: 'hub',
    },
    hub: {
      lines: [{ if: 'pip_story < 2', t: '¿Qué pasa? ¿Quieres que te cuente más? Tengo más.', m: 'happy' }, { if: 'pip_story >= 2', t: '¡Hola otra vez! Hoy te veo muy... existente.', m: 'happy' }],
      choices: [
        { if: 'pip_story == 1', t: 'Cuéntame más del cuento.', go: 'part2' },
        { if: 'pip_story == 2', t: 'Cuéntame la tercera parte.', go: 'part3' },
        { if: 'pip_story >= 3', t: 'Repíteme el cuento desde el principio.', go: 'again' },
        { t: '¿Y tú quién eres?', go: 'me' },
        { t: 'Hasta luego, Pip.', go: 'bye' },
      ],
    },
    part2: {
      lines: [
        { t: 'Vale. Parte dos.', m: 'happy' },
        { t: 'El esqueletito tenía un amigo: un fantasma que no paraba de hablar. Se pasaba el día diciendo que era su mejor amigo.', m: 'happy' },
        { t: 'El esqueletito fingía hartarse. Pero cuando el fantasma se iba, ponía una silla vacía a su lado. Por si volvía.', m: 'sad' },
        { t: '...Es mi parte favorita. No sé por qué. Es la que me hace querer a alguien.', m: 'neutral' },
      ],
      fx: ['set pip_story 2', 'inc trust_mim 0'], go: 'hub',
    },
    part3: {
      lines: [
        { t: 'Eh... la tercera parte no me la sé. Siempre me quedaba dormido ahí. O se le acababa la voz a ella. Creo que era ahí cuando se cansaba.', m: 'sad' },
        { t: 'Sólo me acuerdo de que salía una señora. Muy alta. Y que no hablaba nada.', m: 'neutral' },
        { t: 'Ah, y que el esqueletito no le tenía miedo. Aunque tenía pinta de dar mucho miedo. Eso lo dice la voz muy claramente.', m: 'neutral' },
      ],
      fx: ['set pip_story 3', 'journal characters/tall'], go: 'hub',
    },
    again: { lines: [{ t: 'Había una vez un esqueletito que se despertaba en una habitación sin nada...', m: 'happy' }, { t: '(Cuenta el cuento entero, con las voces. Cada vez que llega a la parte del fantasma, mira de reojo hacia donde estaría Mim.)', s: 'narr' }], go: 'hub' },
    me: {
      lines: [{ t: 'Soy Pip. Estoy aquí desde... no sé. Desde antes que los relojes.', m: 'neutral' }, { t: 'Los que estamos aquí es porque ya nadie piensa en nosotros. Pero yo pienso mucho en el cuento. Así que algo cuenta, ¿no?', m: 'happy' }, { t: 'Si me lo preguntas: creo que si lo recuerdo yo, un poquito existo. Un poquito. Con la mitad de la cabeza.', m: 'neutral' }],
      go: 'hub',
    },
    bye: { lines: [{ t: '¡Hasta luego! Si ves a una señora alta, dile que ya he practicado la parte tres.', m: 'happy' }] },
  },
};
