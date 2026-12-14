// MR. NULL — comerciante de objetos inexistentes. Habla en pasado, presente y futuro a la vez. Foreshadowing del Cap. 2 y 6.
export default {
  who: 'null',
  entry: [{ if: '!met_null', go: 'intro' }, { if: 'has.shy_stamp && !helped_the_merchant', go: 'deliver' }, { go: 'hub' }],
  nodes: {
    intro: {
      fx: ['set met_null 1', 'journal characters/null'],
      lines: [
        { t: 'Ah. Un cliente. Qué atrevimiento por su parte existir.', m: 'neutral' },
        { t: 'NULL & VACÍO, Sociedad Anónima. Anónima porque nadie quiere firmar.', m: 'neutral' },
        { t: 'Vendo objetos que no existen. Con garantía. La garantía tampoco existe, pero es de excelente calidad.', m: 'neutral' },
        { t: '(La máscara blanca no se mueve al hablar. Cada frase llega con un segundo de retraso, como si se pronunciara a la vez en otro día.)', s: 'narr' },
      ],
      go: 'hub',
    },
    hub: {
      lines: [{ if: '!helped_the_merchant', t: '¿Desea algo? Todo lo que tengo es suyo, en cuanto me pague. Es decir, nunca.', m: 'neutral' }, { if: 'helped_the_merchant', t: 'Mi buen cliente. El de los sellos. Elija algo que no existe.', m: 'neutral' }],
      choices: [
        { if: '!helped_the_merchant && !null_stamp_known', t: 'Necesito una moneda inexistente.', go: 'coin' },
        { if: '!helped_the_merchant && null_stamp_known && !has.shy_stamp', t: 'Sobre tu sello perdido...', go: 'stamp_again' },
        { if: 'helped_the_merchant && !has.echo && !got_echo', t: 'Quisiera «Un Eco de Segunda Mano».', go: 'echo' },
        { if: 'helped_the_merchant && !has.tuesday && !got_tuesday', t: 'Quisiera «Un Martes (usado)».', go: 'tuesday' },
        { t: '¿Quién eres, en realidad?', go: 'who' },
        { t: 'Nada. Adiós.', go: 'bye' },
      ],
    },
    coin: {
      lines: [
        { t: 'Qué coincidencia. Justo tengo una. Sin estrenar. Nunca ha existido tan poco.', m: 'neutral' },
        { t: 'Pero está en caja. La caja se abre con sello. El sello... lo perdí. Hace como mañana.', m: 'neutral' },
        { t: 'Es tímido, el sello. Ya se sabe: los sellos se esconden de quienes los necesitan. Si me lo trae, la moneda es suya.', m: 'neutral' },
        { t: 'Y le diré una cosa sobre el martes.', m: 'neutral' },
      ],
      fx: ['set null_stamp_known 1', 'set machine_known 1'], go: 'hub',
    },
    stamp_again: {
      lines: [{ t: 'Lo dejé por el vestíbulo, sí. Por el sureste. Al lado de una mesita que lleva toda la vida en el mismo sitio.', m: 'neutral' }, { t: 'No lo mire de frente. Los sellos son como los muertos recientes: mejor no sostenerles la mirada.', m: 'neutral' }], go: 'hub',
    },
    deliver: {
      lines: [
        { t: '(Mr. Null mira el sello. Después te mira a ti. Después, hacia un lado, a algo que no está.)', s: 'narr' },
        { t: 'Mi sello.', m: 'neutral' }, { t: 'No lo he perdido. Se lo he prestado a usted desde el principio. Eso es lo que todo el mundo olvida del préstamo.', m: 'neutral' },
        { t: 'Aquí tiene su moneda inexistente. Recuérdela con cuidado: pierde valor cada vez que dice que existe.', m: 'neutral' },
        { t: '(Mr. Null baja un poco la voz, aunque aquí no hay nadie.)', s: 'narr' },
        { t: 'Dos avisos gratuitos, que valen más que cualquier moneda.', m: 'neutral' },
        { t: 'Uno: en el bosque los árboles crecen hacia abajo. No mire arriba. Y no crea a nadie que le diga lo que va a pasar... excepto a los que lo dicen con la boca llena.', m: 'neutral' },
        { t: 'Dos: cuando la señora alta hable, escuche con atención la tercera palabra. Es la única que dirá en su vida. O en la de ella. No estoy seguro de cuál estamos hablando.', m: 'neutral' },
      ],
      fx: ['take shy_stamp', 'give null_coin', 'set helped_the_merchant 1', 'toast Recibes: Moneda inexistente'],
      go: 'hub',
    },
    echo: {
      lines: [{ t: 'El Eco. Una joya. De segunda mano, pero con una sola dueña anterior: una cueva.', m: 'neutral' }, { t: '¿Precio? Lo que ya ha perdido. Es decir: nada que pueda cobrarle. Qué suerte.', m: 'neutral' }],
      fx: ['give echo', 'set got_echo 1'], go: 'hub',
    },
    tuesday: {
      lines: [{ t: 'Un martes. Usado, sí, pero sólo un poco, por una mujer que lo pasó entero junto a una ventana.', m: 'neutral' }, { t: 'No se puede gastar, pero sí perder. Si lo pierde, es que lo ha usado bien.', m: 'neutral' }],
      fx: ['give tuesday', 'set got_tuesday 1'], go: 'hub',
    },
    who: {
      lines: [{ t: 'Un cuento sin terminar. Alguien dejó de contarme a la mitad. Me quedé con las ganas, y con el género.', m: 'neutral' },
        { t: 'Por eso vendo lo que no existe: son las cosas que mi cuento habría tenido si alguien hubiese seguido. Una gaviota. Un martes. Una escalera.', m: 'sad' },
        { t: 'No se preocupe: no soy el malo. Eso también dependía de las siguientes páginas.', m: 'neutral' }],
      fx: ['set null_origin 1'], go: 'hub',
    },
    bye: { lines: [{ t: 'Vuelva cuando quiera. O antes.', m: 'neutral' }] },
  },
};
