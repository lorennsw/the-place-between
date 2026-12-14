// Objetos del juego. Todos con descripción original. `later` documenta (para diseño) la utilidad narrativa futura; no se muestra.
export const ITEMS = {
  button: { name: 'Botón de pijama', kind: 'EXTRAÑO', icon: 'button', desc: 'Un botón blanco de cuatro agujeros con un hilo azul todavía atado. No pertenece a nada que lleves puesto. Pesa bastante más de lo que debería.', later: 'Cap. 6: pieza clave del desenlace (el pijama de Teo, cosido por su abuela).' },
  ticket: { name: 'Ficha de turno Nº 0', kind: 'LLAVE', icon: 'ticket', desc: '«Válida para: PUERTA. Caduca: nunca. Ante incidencias, olvide reclamar.» Nadie recordaba haber visto un cero.', later: 'Cap. 6: el cero sólo se imprime para quien no tiene a nadie que lo recuerde.' },
  null_coin: { name: 'Moneda inexistente', kind: 'HERRAMIENTA', icon: 'coin', desc: 'Una moneda que no existe. Pesa lo mismo que no existir: nada, pero con muchísima dignidad.' },
  shy_stamp: { name: 'Sello Tímido', kind: 'HERRAMIENTA', icon: 'stamp', desc: 'Un sello de oficina. Cuando lo miras fijamente se pone rojo... el tampón, quiero decir. Es un sello muy sensible.' },
  echo: { name: 'Eco de segunda mano', kind: 'EXTRAÑO', icon: 'echo', desc: 'Un eco ya usado. Si lo sacudes junto al oído se oye: «...mano». Alguien dijo algo antes que tú, y se le quedó dentro.', later: 'Cap. 3: repite una frase olvidada de un habitante sin nombre.' },
  tuesday: { name: 'Un martes (usado)', kind: 'EXTRAÑO', icon: 'tuesday', desc: 'Un martes. Está un poco gastado por los bordes y huele a lluvia de otra ciudad. No se puede gastar, pero tampoco devolver.', later: 'Cap. 4: ocupa el hueco de un día que le falta a alguien.' },
  cartridge: { name: 'Cartucho sin etiqueta', kind: 'EXTRAÑO', icon: 'cartridge', desc: 'Un cartucho gris con una pegatina descolorida: sólo se lee «...OY». Si te lo acercas al oído se oye una musiquilla de cuatro notas. Alegre. Un poco triste.', later: 'Final secreto: el cartucho guarda la partida de otro.' },
  ring_map: { name: 'Mapa-anillo', kind: 'LLAVE', icon: 'ticket', desc: 'Un disco de corteza con anillos concéntricos que, mirados de dentro hacia fuera, dibujan un mapa. Doña Raíz dice que enseña las vueltas que da este lugar. Los caminos son los anillos; tú eres la mancha.' },
};
export const KIND_ORDER = ['LLAVE', 'HERRAMIENTA', 'EXTRAÑO'];
