// PIXEL — esqueleto de cuatro tonos de verde. Secreto "muy difícil". Habla con frases de cuatro palabras (cuatro tonos).
export default {
  who: 'gbc',
  entry: [{ if: '!met_gbc', go: 'intro' }, { go: 'again' }],
  nodes: {
    intro: {
      fx: ['set met_gbc 1', 'secret s_gbc', 'journal characters/gbc', 'sfx secret'],
      lines: [
        { t: '...', m: 'neutral' }, { t: '¡Hola! (Pip-pip.)', m: 'happy' },
        { t: 'No soy de aquí. Soy de otra memoria. Una que cabe en un bolsillo.', m: 'neutral' },
        { t: 'A veces las memorias se cuelan. Es normal. Es como un cable mal puesto.', m: 'neutral' },
        { t: 'Esta habitación es de las pocas con silencio. Para dormir, está bien. Para existir... no mucho.', m: 'neutral' },
        { t: 'Toma. Es mío. Pero ya no me sirve.', m: 'happy' },
      ],
      after: ['give cartridge', 'toast Recibes: Cartucho sin etiqueta'],
      choices: [{ t: '¿Quién eres?', go: 'who' }, { t: 'Gracias.', go: 'bye' }],
    },
    who: { lines: [{ t: 'Soy el que recuerda un juego. Nada más. No te acordarás de mí. Tampoco hace falta.', m: 'neutral' }, { t: 'Lo bueno es que quien te recordó una vez... ya no se te va. Aunque se apague la pantalla.', m: 'happy' }], go: 'bye' },
    again: { lines: [{ t: '...', m: 'neutral' }, { t: '(Pip-pip.)', m: 'happy' }] },
    bye: { lines: [{ t: 'Cuídate. Y cuida el cartucho.', m: 'happy' }] },
  },
};
