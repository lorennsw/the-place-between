// CAPÍTULO 3 — OLVIDANZA. Registro de nombres (P8), recuerdos como moneda, las hermanas Casi, Orfeo y el contable Gerald.
export const CITIZENS = [   // oficio → nombre correcto. El orden es el de la cola.
  { id: 'baker', label: 'la panadera (harina hasta las cejas)', name: 'DALIA' },
  { id: 'lamp', label: 'el farolero (el de la pértiga)', name: 'CASIMIRO' },
  { id: 'sew', label: 'la costurera (sin dedal)', name: 'BRUNA' },
  { id: 'kid', label: 'el niño de la peonza', name: 'ELOY' },
  { id: 'tuner', label: 'el afinador (con diapasón)', name: 'AURELIO' },
];
export const NAMES = ['AURELIO', 'BRUNA', 'CASIMIRO', 'DALIA', 'ELOY'];
export const SELLABLE = [['mem_lamp', 'La luz de lectura'], ['mem_mim_bunk', 'Literas (según Mim)'], ['mem_pip_story', 'El cuento de Pip'], ['mem_forest_cradle', 'La cuna y la lámpara'], ['mem_drawing', 'El dibujo']];
const pay = (fxAfter, go, verb = 'Pagar con') => [...SELLABLE.map(([id, title]) => ({ if: 'mem.' + id, t: `${verb} «${title}»`, fx: ['sellmem ' + id, ...fxAfter], go })), { t: 'Mejor no.', go: 'bye' }];

export const notary = {
  who: 'notary',
  entry: [{ if: 'registry_done', go: 'hub2' }, { if: '!notary_met', go: 'intro' }, { go: 'hub' }],
  nodes: {
    intro: {
      fx: ['set notary_met 1', 'journal characters/notary', 'journal notes/registry'],
      lines: [
        { t: 'Siguiente. No, usted no. Usted tampoco. Ah: usted, el esqueleto que no sabe cómo se llama. Eso nos pasa a todos aquí.', m: 'neutral' },
        { t: 'Soy la Notaria. Tuve nombre, pero lo registré en un archivo y el archivo se registró en otro. Ahora sólo me llaman «la Notaria»; con mayúscula, por cortesía.', m: 'neutral' },
        { t: 'En Olvidanza nadie conserva su nombre. Se les cae por la calle, como las monedas. Mi trabajo es devolverlos a su dueño y archivarlos en regla.', m: 'neutral' },
      ],
      go: 'hub',
    },
    hub: {
      lines: [{ t: '¿Trámite, consulta o confesión?', m: 'neutral' }],
      choices: [
        { t: '¿Qué es lo que hay que hacer aquí?', go: 'task' },
        { t: '¿Cómo sé quién es quién?', go: 'rules' },
        { t: 'Quiero salir de la ciudad.', go: 'exit' },
        { if: 'name_in_registry', t: 'Mi nombre ya consta en el registro...', go: 'filed' },
        { t: 'Luego vuelvo.', go: 'bye' },
      ],
    },
    task: { lines: [
      { t: 'Cinco vecinos esperan en la plaza con la etiqueta en blanco: la panadera, el farolero, la costurera, el niño de la peonza y el afinador.', m: 'neutral' },
      { t: 'Hay cinco nombres sueltos: AURELIO, BRUNA, CASIMIRO, DALIA y ELOY. Debe asignar cada uno a su dueño, en el libro de registro de mi mostrador.', m: 'neutral' },
      { t: 'Si se equivoca, el registro rechaza el conjunto entero. No le diré cuál falla: eso sería ayudar, y la ayuda requiere formulario.', m: 'neutral' },
    ], go: 'hub' },
    rules: { lines: [
      { t: 'En esta ciudad, lo que se dice no consta. Sólo consta lo escrito. Los chismes del Vestíbulo no valen: yo ya he leído cosas muy distintas en cada cartel.', m: 'neutral' },
      { t: 'Busque lo escrito: el tablón de la plaza, los carteles del mercado, los objetos sin dueño de la Calle de los Relojes. Y pregunte a quien mire con oído y no con ojos.', m: 'neutral' },
    ], go: 'hub' },
    exit: { lines: [{ t: 'La puerta del Teatro Sin Obra, al norte, es la única salida. Necesita dos cosas: mi PASE sellado... y una ENTRADA. Una entrada se paga con un recuerdo, o con una buena acción. Yo no pregunto cuál.', m: 'neutral' }, { t: 'El pase sólo lo sello cuando el registro esté en regla.', m: 'neutral' }], go: 'hub' },
    filed: { lines: [{ t: 'Consta. Lo que consta se archiva, y lo archivado deja de moverse. Es un honor y es una condena; la diferencia depende del papel.', m: 'neutral' }], go: 'hub' },
    bye: { lines: [{ t: 'Que le vaya la vida. O que se la vaya olvidando poco a poco; es lo habitual.', m: 'neutral' }] },
    // ---- tras registrar ----
    stamped: {
      fx: ['set pase_given 1', 'give pase_notaria', 'sfx secret'],
      lines: [
        { t: 'Cinco nombres, cinco dueños, todos en regla. El registro está conforme. ¡Pum!', m: 'happy' },
        { t: 'Tome su pase. Y ahora, un formulario más: usted, el esqueleto, sigue sin nombre. Es un agujero administrativo. Tengo uno de sobra.', m: 'neutral' },
        { t: '«EUSEBIO». Quedó vacante esta mañana. Le quedará grande, pero ya crecerá.', m: 'neutral' },
      ],
      go: 'offer',
    },
    offer: { choices: [
      { t: 'Aceptar el nombre «EUSEBIO».', fx: ['set borrowed_name 1', 'set name_choice accepted', 'journal notes/registry'], go: 'accepted' },
      { t: 'Rechazarlo: no es mío.', fx: ['set name_choice refused'], go: 'refused' },
      { if: 'mem.mem_drawing', t: 'Pedirle que escriba «T _ _ O», lo del dibujo.', go: 'blank' },
    ] },
    accepted: { lines: [{ t: 'Eusebio. Qué elegancia. Ya lo anoto. ...Se le ha puesto un poco la cara de Eusebio.', m: 'happy' }], fx: ['emit name_accepted'], go: 'hub2' },
    refused: { lines: [{ t: 'Cuánta dignidad. Le va a doler el vacío. Cuando quiera uno, aquí estaré. O no.', m: 'neutral' }], go: 'hub2' },
    blank: { lines: [{ t: '«T, espacio, espacio, O». No puedo registrar lo tachado. Alguien lo borró con cariño, y eso es una protección legal.', m: 'sad' }, { t: 'Pero ese nombre existe. Hay una fuente en la plaza que guarda lo que se le susurra. Con cuidado: lo que se susurra a una fuente... queda.', m: 'neutral' }], fx: ['set fountain_hint 1', 'journal notes/registry'], go: 'hub2' },
    hub2: {
      lines: [{ if: '!pase_given', t: 'Ya ha cumplido con el registro. ¿Su pase? ...Aquí tiene.', m: 'neutral' }, { if: 'pase_given', t: 'El registro está al día. ¿Algo más, o va a hacer cola por gusto?', m: 'neutral' }],
      fx: ['set pase_given 1', 'give pase_notaria'],
      choices: [
        { if: '!borrowed_name && !remembered_name && !name_choice', t: '¿Me ofrecía un nombre?', go: 'offer' },
        { if: 'borrowed_name', t: 'Me lo he pensado: no quiero ser Eusebio.', go: 'return_name' },
        { t: '¿Y la entrada para el teatro?', go: 'exit' },
        { if: 'name_in_registry', t: 'Mi nombre ya consta en el registro...', go: 'filed' },
        { t: 'Gracias, Notaria.', go: 'bye' },
      ],
    },
    return_name: { lines: [{ t: 'Qué descortesía. Devuélvalo. Está un poco usado, pero lo cambiaré por otro algún día.', m: 'neutral' }], fx: ['unset borrowed_name', 'set name_choice refused'], go: 'hub2' },
  },
};

export const notary_stamped = { ...notary, entry: [{ go: 'stamped' }] };

export const gerald2 = {
  who: 'gerald',
  entry: [{ if: '!met_gerald2', go: 'intro' }, { go: 'hub' }],
  nodes: {
    intro: {
      fx: ['set met_gerald2 1'],
      lines: [
        { t: '¡Silencio! ...Ah, eres tú. Ya no estoy en la cola: me ascendieron. Gerald, CONTABLE de Olvidanza. La corbata ahora es de pana.', m: 'happy' },
        { t: 'Aquí todo se paga en recuerdos. Yo los llevo. Yo me quedo un diez por ciento. Nadie recuerda ya cuál era el otro noventa.', m: 'neutral' },
      ],
      go: 'hub',
    },
    hub: {
      lines: [{ t: '¿Una consulta contable?', m: 'neutral' }],
      choices: [
        { t: '¿Cómo funciona esto de pagar con recuerdos?', go: 'how' },
        { if: '!registry_done && !paid_urgent', t: 'Necesito resolver el registro. ¿Alguna pista?', go: 'gossip' },
        { if: '!registry_done && !paid_urgent', t: 'Trámite URGENTE: los cinco nombres, ya.', go: 'urgent' },
        { if: 'paid_urgent', t: 'Repíteme los nombres, que los he pagado.', go: 'names' },
        { t: 'Nada, Gerald.', go: 'bye' },
      ],
    },
    how: { lines: [
      { t: 'Un recuerdo vale lo que vale para ti. Para mí vale un sello. Te lo quito, lo archivo... y tú lo olvidas. Es limpio. Es legal. Es una pena, pero no es ilegal.', m: 'neutral' },
      { t: 'Ojo: lo que vendes no vuelve. Se lo queda la ciudad. Y los recuerdos que te quedan... son los que de verdad eres.', m: 'sad' },
    ], go: 'hub' },
    gossip: { lines: [
      { t: 'Chismes gratis: la costurera se llama Dalia. Lo juro por la corbata. ...Aunque a lo mejor es otra corbata.', m: 'happy' },
      { t: 'La Notaria dice que lo dicho no consta. Qué mujer. Yo creo que lo escrito miente más.', m: 'neutral' },
    ], fx: ['set gossip_gerald 1', 'journal notes/registry'], go: 'hub' },
    urgent: { lines: [
      { t: 'Trámite urgente. Te doy los cinco nombres, correctos y verificados, a cambio de UN recuerdo. Sin preguntas, sin cola, sin esfuerzo.', m: 'happy' },
      { t: 'Lo que pierdes no vuelve. Elige con cuidado... o no elijas: la cola es gratis.', m: 'neutral' },
    ], choices: pay(['set paid_urgent 1', 'secret s_urgent', 'journal notes/registry'], 'names') },
    names: { lines: [
      { t: 'Apunta, que no me repito. La panadera: DALIA. El farolero: CASIMIRO. La costurera: BRUNA. El niño: ELOY. El afinador: AURELIO.', m: 'neutral' },
      { t: 'Ahora ve a la Notaria y no digas que te lo dije yo. La burocracia no perdona los atajos... salvo cuando se pagan.', m: 'happy' },
    ], fx: ['set urgent_names 1', 'journal notes/registry'], go: 'hub' },
    bye: { lines: [{ t: 'Conserve su ticket. O no. Los tickets son un recuerdo, en el fondo.', m: 'neutral' }] },
  },
};

export const merchant = {
  who: 'merchant',
  entry: [{ if: '!met_merchant', go: 'intro' }, { go: 'hub' }],
  nodes: {
    intro: { fx: ['set met_merchant 1', 'journal characters/merchant'], lines: [
      { t: '¡Recuerdos frescos, recuerdos de segunda mano, recuerdos con y sin final!', m: 'happy' },
      { t: 'Compro recuerdos. Vendo olvidos. Cada frasco de mi puesto es la tarde de alguien. Los más caros son los de infancia: tienen más sabor.', m: 'happy' },
    ], go: 'hub' },
    hub: { lines: [{ if: 'has.entrada_teatro', t: 'Ya tiene su entrada. Qué buen cliente: el que más pierde, más compra.', m: 'neutral' }, { if: '!has.entrada_teatro', t: '¿Busca algo? ¿O viene a deshacerse de algo?', m: 'neutral' }], choices: [
      { if: '!has.entrada_teatro', t: 'Quiero una entrada para el Teatro.', go: 'ticket' },
      { t: '¿Qué hacen con los recuerdos que compran?', go: 'what' },
      { t: '¿Hay otra forma de conseguir la entrada?', go: 'other' },
      { t: 'Sólo miraba.', go: 'bye' },
    ] },
    ticket: { lines: [{ t: 'Una entrada para la función que no existe. Cuesta un recuerdo. Elija el que menos le duela... o el que más. Yo no discrimino.', m: 'neutral' }], choices: pay(['give entrada_teatro', 'set ticket_bought 1'], 'sold', 'Vender') },
    sold: { lines: [{ t: 'Trato hecho. Frasco etiquetado, guardado, olvidado. ¡Que disfrute de la función!', m: 'happy' }], go: 'hub' },
    what: { lines: [{ t: 'Los guardo. A veces los derramo en la plaza al amanecer y la ciudad recuerda un poco. Por eso aún hay pan, aún hay relojes. Olvidanza se alimenta de lo que vendemos.', m: 'neutral' }, { t: '...Es feo dicho así. Pero lo dicho no consta, ¿no?', m: 'sad' }], go: 'hub' },
    other: { lines: [{ t: 'Las Hermanas Casi, aquí al lado, llevan una vida discutiendo. Quien las arregle recibe una entrada de regalo. Aunque arreglar a dos hermanas cuesta más que un recuerdo.', m: 'neutral' }], fx: ['set heard_casi_hint 1'], go: 'hub' },
    bye: { lines: [{ t: 'Vuelva cuando se acuerde de algo que no le sirva.', m: 'happy' }] },
  },
};

const twin = (me, other, meName, otherName, mine, hers) => ({
  who: me,
  entry: [{ if: 'casi_resolved', go: 'after' }, { if: 'casi_side', go: 'side' }, { if: '!heard_' + me, go: 'intro' }, { go: 'hub' }],
  nodes: {
    intro: { fx: ['set heard_' + me, 'journal characters/casi', 'journal notes/casi_note'], lines: [
      { t: mine[0], m: 'neutral' }, { t: mine[1], m: 'sad' }, { t: mine[2], m: 'neutral' },
    ], go: 'hub' },
    hub: { lines: [{ if: '!heard_' + other, t: 'Habla con mi hermana. Ya verás cómo te cuenta otra cosa. Yo sólo digo lo que pasó.', m: 'neutral' }, { if: 'heard_' + other, t: 'Ya has oído a las dos. ¿Qué piensas?', m: 'neutral' }], choices: [
      { if: 'heard_twinA && heard_twinB', t: '(Dar mi veredicto.)', go: 'verdict' },
      { t: 'Cuéntame otra vez.', go: 'again' },
      { t: 'Luego.', go: 'bye' },
    ] },
    again: { lines: [{ t: mine[0], m: 'neutral' }, { t: mine[1], m: 'sad' }], go: 'hub' },
    verdict: { lines: [{ t: 'Una de las dos tiene razón. O eso quiero creer. Di, ¿de quién es el recuerdo de los limones?', m: 'neutral' }], choices: [
      { t: `De ${meName} (${me === 'twinA' ? 'la dorada' : 'la azul'}).`, fx: ['set casi_side ' + me, 'give entrada_teatro', 'give limon', 'set casi_loser ' + other], go: 'side_won' },
      { t: `De ${otherName} (${me === 'twinA' ? 'la azul' : 'la dorada'}).`, fx: ['set casi_side ' + other, 'set casi_loser ' + me], go: 'side_lost' },
      { t: 'Es de las dos. Pero hace falta un recuerdo prestado para recomponerlo.', go: 'share' },
      { t: 'No me corresponde decidir.', go: 'bye' },
    ] },
    side_won: { lines: [{ t: '¡Lo sabía! Toma: la entrada, y un limón. El limón es real, aunque yo no.', m: 'happy' }, { t: '...Mi hermana se ha quedado muy callada. Y se ve un poco menos... definida.', m: 'sad' }], fx: ['emit casi_one_side'], go: 'bye' },
    side_lost: { lines: [{ t: '¿De ella? ...Vaya. Entonces el recuerdo no es mío. Entonces, ¿qué soy yo?', m: 'sad' }, { t: 'Toma la entrada que guardaba para mí. Ya no la necesito: ¿para qué quiero un teatro, si no tengo recuerdos que proyectar?', m: 'sad' }], fx: ['give entrada_teatro', 'emit casi_one_side'], go: 'bye' },
    share: { lines: [{ t: 'Un recuerdo roto sólo se arregla con otro que lo sostenga. Habría que prestarlo: no vuelve. ¿Cuál das?', m: 'neutral' }], choices: pay(['set casi_resolved 1', 'set casi_side shared', 'give entrada_teatro', 'give limon', 'mem mem_city_lemons', 'secret s_lemons', 'emit casi_shared'], 'shared_done', 'Prestar'), },
    shared_done: { lines: [{ t: 'Mira. Ahora las dos lo vemos igual. ¿Ves los limones, hermana?', m: 'happy' }, { t: 'Gracias. Ha sido el préstamo más caro y el mejor trato. Toma la entrada. Y un limón, que sobra.', m: 'happy' }], go: 'bye' },
    side: { lines: [{ if: "casi_side == '" + me + "'", t: 'Gracias por darme la razón. Pero ya no me río tanto como antes: mi hermana se ha vuelto casi transparente.', m: 'sad' }, { if: "casi_side == '" + other + "'", t: 'Ella es la dueña del recuerdo. Yo soy... una invitada de mi propia vida.', m: 'sad' }], go: 'bye' },
    after: { lines: [{ t: 'Las dos recordamos lo mismo, y es lo más parecido a la paz que hemos tenido. Casi.', m: 'happy' }] },
    bye: { lines: [{ t: 'Hasta luego.', m: 'neutral' }] },
  },
});
export const twinA = twin('twinA', 'twinB', 'la dorada', 'la azul',
  ['Soy una de las Casi. La dorada. Mi hermana y yo estamos así desde antes de olvidar cómo nos llamamos: casi gemelas, casi amigas, casi de acuerdo.', 'El recuerdo de los limones es MÍO. Pelábamos limones en la cocina, yo los pelaba, ella los miraba. Y ahora ella se lo ha quedado, porque lo cuenta mejor.', 'Si me das la razón, te doy una entrada para el teatro. Tengo dos y no me hacen falta las dos.'], []);
export const twinB = twin('twinB', 'twinA', 'la azul', 'la dorada',
  ['Soy la otra Casi. La azul. Mi hermana te habrá contado su versión. Está equivocada: yo pelaba los limones. Ella tiraba las cáscaras.', 'El recuerdo de los limones es MÍO. Tenía el olor, el sol en la ventana, la voz de la cocina... y ella lo cuenta como suyo.', 'Si me das la razón te doy una entrada para el teatro. Tampoco me hace falta.'], []);

export const orfeo = {
  who: 'orfeo',
  entry: [{ if: '!met_orfeo', go: 'intro' }, { go: 'hub' }],
  nodes: {
    intro: { fx: ['set met_orfeo 1', 'journal characters/orfeo', 'journal places/clocks'], lines: [
      { t: 'Chsss. Escucho a alguien que no hace ruido de pasos... pasos de hueso. Bienvenido, esqueleto.', m: 'neutral' },
      { t: 'Soy Orfeo, relojero. Estoy ciego. No lo siento: los relojes se miran con las manos.', m: 'neutral' },
      { t: 'Todos estos relojes llevan años parados. Y aun así, cada día, vienen a pedirme que les dé cuerda. ¿Quién se acuerda de la hora, cuando nadie se acuerda de nada?', m: 'sad' },
    ], go: 'hub' },
    hub: { lines: [{ t: '¿Qué te trae por mi taller?', m: 'neutral' }], choices: [
      { t: '¿Por qué están parados los relojes?', go: 'why' },
      { t: '¿Has visto un dedal con una inicial?', go: 'thimble' },
      { t: '¿Conoces al afinador de la plaza?', go: 'tuner' },
      { if: 'clocks_seen >= 5 && !orfeo_gift', t: 'He mirado todos los relojes. Marcan la misma hora.', go: 'gift' },
      { t: 'Hasta luego, Orfeo.', go: 'bye' },
    ] },
    why: { lines: [{ t: 'Cada reloj se paró cuando alguien dejó de acordarse de alguien. Un reloj no mide el tiempo: mide cuánto hace que te olvidaron.', m: 'sad' }, { t: 'Mira tú mismo los de la calle. Yo no puedo verlos: tengo que creerte.', m: 'neutral' }], go: 'hub' },
    thimble: { lines: [{ t: 'Sí. Está en la caja de objetos sin dueño, al fondo. Un dedal de plata con una letra grabada. Lo trajo la costurera de la cola para que le diera brillo y no lo ha recogido.', m: 'neutral' }, { t: 'Yo lo toco: una «B». Pero no me hagas caso; lo escrito se lee con los ojos, no con los dedos.', m: 'neutral' }], fx: ['set clue_thimble 1', 'journal notes/registry'], go: 'hub' },
    tuner: { lines: [{ t: 'El afinador. Mi aprendiz, hace mucho. Dice que no recuerda su nombre. Yo sí, a medias: tiene siete letras. Ni más corto que el de la panadera, ni tan largo como el del farolero.', m: 'neutral' }, { t: 'Lo tengo en la punta de los dedos. Si lo digo, ya no lo recuerdo. Ese es el problema del oficio.', m: 'sad' }], fx: ['set clue_tuner 1', 'journal notes/registry'], go: 'hub' },
    gift: { lines: [
      { t: 'Las tres y diez. Siempre las tres y diez. Lo sé desde hace años, aunque no sé de dónde lo sé.', m: 'sad' },
      { t: 'Esa fue la hora en que alguien dejó de acordarse de alguien... y no era de un vecino. Era de alguien que te quiere, que no puede venir, y que está dejando de poder esperar.', m: 'sad' },
      { t: 'Llévate este reloj. Es el único que no he parado. Cuando llegue el momento de volver a la hora, sabrás qué hacer con él.', m: 'neutral' },
    ], fx: ['set orfeo_gift 1', 'give reloj_parado', 'secret s_clocks', 'journal notes/clocks_note'], go: 'hub' },
    bye: { lines: [{ t: 'Que el tiempo te sea corto... pero no demasiado.', m: 'neutral' }] },
  },
};
