// Fragmentos de memoria. `scene` = clave del pintor de la escena; `contradicts` = ids con los que choca (el jugador decide cuál creer).
export const MEMORIES = {
  mem_lamp: { title: 'La luz de lectura', ch: 1, scene: 'lamp',
    lines: ['Es de noche, pero hay una luz. Una lámpara baja, de tulipa amarilla.', 'Alguien lee en voz baja, sentada junto a una cama muy blanca. Huele a lavanda y a lejía.', '«...y el esqueletito no tenía miedo, porque alguien se había quedado a su lado.»', 'La voz se corta un segundo. Después vuelve, más firme, como si leer fuese la única manera de no llorar.'],
    note: 'Una cama de hospital. Una persona leyendo. Una lámpara. Se parece a la habitación en la que desperté.' },
  mem_mim_bunk: { title: 'Literas (según Mim)', ch: 1, scene: 'bunk', contradicts: ['mem_lamp'],
    lines: ['Dos siluetas bajo una manta, con una linterna que se enciende y se apaga.', '«Tú arriba, yo abajo. Compartíamos la manta y la linterna. Nunca las devolvimos.»', 'Risas ahogadas. Alguien dice «chist» desde lejos, y se ríen más.'],
    note: 'Mim cuenta que dormíamos en literas. Pero mi recuerdo de la lámpara sólo tenía una cama. Uno de los dos recuerda mal... o recuerda otra cosa.' },
  mem_pip_story: { title: 'El cuento de Pip', ch: 1, scene: 'story',
    lines: ['«Había una vez un esqueletito que se despertaba en una habitación sin nada. Sólo una silla, una lámpara y una puerta.»', '«Y cuando se levantaba, decía: Qué raro... juraría que ayer tenía piel.»', 'Pip lo recita de memoria, con las voces. Alguien se lo contó tantas veces que se le quedó pegado como un hueso a otro hueso.'],
    note: 'Pip conoce un cuento que empieza igual que mi despertar. Alguien se lo contó antes de que yo llegara aquí.' },
  mem_forest_cradle: { title: 'La cuna y la lámpara', ch: 2, scene: 'cradle', contradicts: ['mem_mim_bunk'],
    lines: ['Una cuna de madera clara. Del techo cuelga, de un cordón, una lámpara de tulipa amarilla.', 'Alguien mece la cuna con un pie y tararea seis notas. Siempre las mismas seis.', '«Duérmete, que yo me quedo. Aquí hay una luz. Y la luz se queda también.»'],
    note: 'Una cuna con la lámpara colgada encima. No hay literas. Sigo sin saber a quién pertenecía esa cuna... ni por qué la lámpara me sigue.' },
  mem_drawing: { title: 'El dibujo', ch: 1, scene: 'drawing',
    lines: ['Unos dedos pequeños sujetan un lápiz rojo. Aprietan tanto que rompen la punta.', 'No quieren que el nombre se vea. Pero lo tachan despacio, con cuidado, como quien tacha algo para que no se lo lleven.', 'Una voz de adulto, muy cerca: «Se escribe con todas las letras, cariño. Así no se pierde.»'],
    note: 'Un dibujo infantil con un nombre tachado: «T _ _ O». Alguien que me quería lo escribió así para que no se perdiera. Y alguien lo tachó.' },
};
