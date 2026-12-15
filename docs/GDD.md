# THE PLACE BETWEEN — Game Design Document (Fase 0)

> Aventura narrativa 3D, cámara inclinada, estética PS1/PSX. Single-player, web (Three.js + Vite).
> Este documento es la **fuente de verdad** de la historia y del plan. **Contiene spoilers completos.**
> Estado real de implementación: ver §15. Lo que no esté marcado como implementado **no existe aún**.

---

## 1. Visión en una frase

Un esqueleto despierta en una habitación sin suelo, ni cielo, ni horizonte, sin recordar quién es. Camina por un Lugar construido con lo que el mundo ha olvidado… y descubre que alguien lleva muchísimo tiempo esperándolo.

**Pilares:** Curiosidad · Humor absurdo · Melancolía · Inquietud. Todos los personajes no son oscuros: unos son ridículos (Gerald), otros entrañables (Pip), otros inquietantes sin ser agresivos (La Alta). Nadie combate. No hay enemigos ni oleadas.

**Sensación objetivo:** un videojuego perdido de PlayStation 1 encontrado en una caja vieja.

---

## 2. El misterio central (explicación coherente y secreta)

### 2.1 Reglas del mundo (nunca se explican de golpe)
1. **Piel = ser recordado por alguien vivo.** Mientras una persona viva te recuerda, "tienes piel".
2. **Hueso = lo que queda cuando ningún vivo te recuerda.** Los que llegan al Lugar son esqueletos: los olvidados.
3. **El Lugar Intermedio es un archivo.** Los olvidados esperan en él hasta que su historia queda *contada del todo*; entonces "cruzan" (descansan).
4. **Fantasma = olvidado sostenido por la memoria de *otro habitante*.** Un fantasma dura lo que dure quien lo recuerda. Por eso Mim es un fantasma… y por eso se está desvaneciendo (ver 2.3).
5. **El tiempo no existe aquí.** Dos habitantes pueden haber llegado con siglos de diferencia y haberse "conocido ayer".

### 2.2 La verdad
- **El protagonista es TEO (Mateo), un niño de 9 años** que murió hace ~70 años en la **Sala 4** (pediatría) de un hospital, tras una larga enfermedad.
- Su **abuela ELVIRA** se sentaba cada noche junto a su cama, bajo una lámpara de lectura baja, y para que no tuviera miedo le inventó un cuento: **«El esqueletito que no tenía miedo»**. Teo, fascinado con sus radiografías («por dentro soy un esqueleto»), era el protagonista. El cuento empezaba así: *una habitación sin nada, una silla, una lámpara, una puerta… y el esqueletito decía: «Qué raro… juraría que ayer tenía piel.»*
- Tras la muerte de Teo, Elvira siguió contando el cuento durante **cuatro décadas** como voluntaria en esa misma sala, a decenas de niños enfermos. Cada niño que murió *conservó el cuento*. Por eso en el Lugar **todos los niños olvidados conocen a Teo como leyenda**, y ese cuento compartido es una red de memoria que mantiene a muchos de ellos "recordados".
- **Elvira recordó a Teo setenta años.** Eso fue su piel: la memoria de una abuela. **Anoche —tiempo del Lugar— Elvira murió.** Con ella se apagó la última memoria viva de Teo: *«juraría que ayer tenía piel»* es literal. Teo, que llevaba suspendido en el Vestíbulo ("recordado pero ausente"), pierde la piel y despierta en la Habitación, que es **la habitación de hospital reconstruida por la memoria de su abuela**: la silla donde ella se sentaba, la lámpara, la puerta, la marca de la cama.
- **Elvira no ha llegado todavía.** Está "de camino". En el Lugar la memoria de una persona se dibuja *como la recuerdan los demás*: Teo la recordaba de niño, tumbado, mirando hacia arriba, con los adultos altísimos; y la última noche ella casi no habló. Por eso su figura es **LA ALTA**: enorme, silenciosa, con el abrigo del hospital, que mira desde lejos porque **el Lugar no la deja acercarse** hasta que el cuento esté completo. No es una amenaza: es **una abuela intentando llegar a su nieto**.
- **MIM** es **Miguel**, el mejor amigo de Teo en la Sala 4. Murió una semana después que él. Es un fantasma porque **Teo lo recordó** (fue lo último que Teo pensó). Pero Teo ha perdido la memoria al llegar, así que **Mim se está desvaneciendo** y lo sabe. Su pesadez, su hiperactividad y su insistencia son **miedo disfrazado de humor**. Miente a veces (ej. «literas») para que Teo lo reconozca; su recuerdo es una versión embellecida (ver contradicciones).
- **PIP** es una niña de la Sala 4 (murió 20 años después). Oyó el cuento de boca de Elvira. Cree que Teo es un personaje inventado; **no sabe que es real**. Se quedó dormido siempre en la parte 3 del cuento… porque Elvira, agotada, nunca la terminaba: **la parte 3 es la que Elvira nunca llegó a contar**: el final del cuento.
- **MR. NULL** es **un cuento que Elvira empezó y dejó a medias** (el villano "ladrón de cosas" que nunca llegó a existir del todo). Vende "objetos que no existen" porque son las cosas que *habría tenido* su cuento. Sabe el futuro porque vive en las páginas que nunca se escribieron. No es el malo: *eso dependía de las siguientes páginas*. Es cómico y trágico.
- **EL LUGAR se está deshaciendo** (Cap. 5 «La otra cara»): al morir Elvira, el último "narrador" desaparece y la red de memoria del cuento se resquebraja. Las anomalías (sonidos mal, escenarios repetidos, NPCs que dejan de recordar) son **el cuento perdiendo coherencia**. **La presencia de Teo es especial** porque él *es el cuento*: si Teo lo cuenta, el Lugar se sostiene.

### 2.3 La pregunta del final
El cuento no tiene final (parte 3). **Teo debe decidir cómo termina.** La respuesta depende de a quién ayudó, qué recordó, qué creyó, y qué hizo con los objetos «inútiles» (sobre todo el **botón de pijama**, que cose el final).

### 2.4 Cronología (tiempo del Lugar, referencia interna)
| Cuándo | Evento |
|---|---|
| Hace ~70 años | Teo (9) enferma. Elvira le inventa el cuento. Teo muere en la Sala 4. |
| Hace ~70 años + 1 sem. | Miguel («Mim») muere. Teo, ya olvidado en lo hondo, lo recordó: Mim se vuelve fantasma. |
| Años siguientes | Elvira cuenta el cuento a decenas de niños. Pip lo oye hace ~50 años. |
| «Anoche» | Elvira muere. Teo pierde la piel y despierta en la Habitación. |
| Cap. 1–6 | El Lugar se deshace; Elvira se acerca. |

---

## 3. Tono y reglas de escritura
- Cada capítulo mezcla las 4 emociones. Un personaje absurdo por cada uno emotivo.
- **Diálogos escritos a mano**, nunca generados. Ritmo corto, contraste humor/emoción (el chiste prepara el golpe).
- **Foreshadowing obligatorio**: toda pista importante se coloca ≥2 capítulos antes de su pago. Tabla en §10.
- Contradicciones **intencionadas** (Mim vs. Pip vs. lámpara) para que el jugador construya teorías.
- Idioma de la obra: **español**. UI con etiquetas clásicas en inglés (NEW GAME, CONTINUE…) por estética de época. Idiomas adicionales: arquitectura de textos preparada, sin traducir todavía.

---

## 4. Personajes (ficha: diseño · personalidad · historia · objetivo · secretos · reacciones · evolución)

### Protagonista — TEO (nombre oculto hasta Cap. 6)
- **Diseño:** el modelo original *PSX Low Poly Skeleton* (Puck, CC0). Sin alterar proporciones. Animaciones 100 % procedurales sobre las 19 piezas originales.
- **Personalidad:** seco, curioso, humor de resignación («qué raro…»). Habla poco. Valiente por costumbre: de niño le dijeron que *los huesos no se asustan*.
- **Nombre mostrado:** «???» hasta `remembered_name`.
- **Evolución:** de espectador desorientado → hilo que cose el cuento.

### MIM (Miguel) — fantasma, «tu mejor amigo»
- **Diseño:** sábana translúcida con dithering, ojos negros, flota. Voz triangular aguda.
- **Personalidad:** hablador, pesado, entusiasta, inseguro. Hace chistes para no pensar. Se calla a mitad de frase cuando algo le duele.
- **Objetivo oculto:** que Teo lo recuerde **antes de desvanecerse**.
- **Secretos:** conoce el botón (Teo se lo cosió de un pijama en la Sala 4 como regalo); miente en «literas».
- **Evolución:** `trust_mim` sube con atención. Con confianza alta, ofrece su recuerdo verdadero (Cap. 4). Con confianza baja, se esfuma antes del Cap. 6 (final «Solo»).
- **Memoria entre partidas:** si `meta.playCount>1`, Mim dice que «esto ya lo hemos hecho».

### PIP — esqueletito (variante de textura 2)
- **Diseño:** el mismo esqueleto a escala 0,55, textura alternativa del pack.
- **Personalidad:** curiosa, inocente, parlanchina; vergonzosa con «famosos».
- **Historia:** niña de la Sala 4; guardiana del cuento.
- **Objetivo:** oír la **parte 3**. Pista clave: Elvira se cansaba… porque la parte 3 *no está escrita*.
- **Evolución:** cada parte del cuento que cuenta (3 hitos) revela algo cierto: Teo, Mim, La Alta.

### MR. NULL — comerciante de objetos que no existen
- **Diseño:** bruja low-poly con escoba y polillas (modelo CC BY 4.0, ver créditos; reducido y pintado por `tools/build-witch.mjs`). Cada frase llega con retraso (existe en otro día). Su retrato de diálogo es el modelo 3D asomando del marco.
- **Personalidad:** pomposo, cordial, enigmático, cómico.
- **Objetivo:** que alguien **termine su cuento**. Si Teo lo hace (Cap. 5), Null «existe» y su tienda se vuelve real.
- **Secretos:** conoce el futuro porque vive en páginas no escritas. Sus «avisos gratuitos» son pistas verdaderas (Cap. 2 y Cap. 6).

### LA ALTA — figura silenciosa
- **Diseño:** ~2,9 m, abrigo largo, sin rostro. Aparece **lejos** (ventanas del Vestíbulo, claros del bosque…) y **más cerca cada vez**. Desaparece si la miras demasiado: se aparta, no huye.
- **Verdad:** Elvira. **Una sola frase en todo el juego (Cap. 6):** «Mi pequeño Teo…». **La tercera palabra es el nombre** (aviso de Mr. Null en Cap. 1).
- **Reglas:** nunca agresiva; el jugador debe sentir *inquietud*, que se transforma en *ternura* al revelarse.

### GERALD — taburete funcionario (Cap. 1, absurdo)
Funcionario de la Cola «desde antes de ser silla». Código moral: no ceder el puesto. Pista de puzle (el sello tímido). Reaparece como contable de la Ciudad (Cap. 3).

### PIXEL — esqueleto de 4 tonos de verde (secreto)
De «otra memoria que cabe en un bolsillo». Aparece en la Sala Blanca **a la segunda visita**. Da el **cartucho sin etiqueta** (clave del final secreto).

### Reparto por capítulo (nombres definitivos, diseño y función)
| Cap. | Personaje | Tipo | Función |
|---|---|---|---|
| 2 | **DOÑA RAÍZ** | árbol anciano que habla hacia abajo | Sabe el futuro del bosque; guarda el mapa-anillo |
| 2 | **ZORRO AYER** | zorro reportero | Cuenta noticias «de mañana» (ya ocurridas… aún no) |
| 2 | **LOS CUERVOS DEL REVÉS** (3) | animales cómicos | Pistas contradictorias (puzle) |
| 2 | **CARACOL «ATAJO»** | caracol | Camino corto = camino largo (puzle de rutas) |
| 3 | **LA NOTARIA SIN NOMBRE** | funcionaria | Registra/regala nombres |
| 3 | **ORFEO, EL RELOJERO CIEGO** | artesano | Arregla relojes sin horas; secreto temporal |
| 3 | **LAS HERMANAS CASI** | gemelas que se disputan un recuerdo | Misión secundaria con decisión moral |
| 3 | **GERALD** (vuelve) | contable | Cobra recuerdos; subtrama del puesto |
| 4 | **MIM NIÑO / MIM VIEJO** | versiones temporales | Revelan la verdad de «literas» |
| 4 | **LA ENFERMERA SIN TURNO** | recuerdo ambiguo | Guarda la llave de la Sala 4 |
| 5 | **EL CORO DE LAS COSTURAS** | anomalías con voz | Explica el cuento deshaciéndose |
| 5 | **MR. NULL (cuento)** | ver arriba | Clímax de su subtrama |
| 6 | **ELVIRA / LA ALTA** | revelación | Final |

---

## 5. Relaciones y memoria de NPCs
Variables de relación (`trust_mim`, `pip_story`, `helped_the_merchant`, …). Los NPCs **recuerdan**: diálogos condicionados con el mini-lenguaje de condiciones (`&&`, `||`, `has.item`, `mem.id`, `visited.zona`, `meta.campo`). **Memoria entre partidas** guardada en `meta.npc` y `meta.playCount`, `meta.namesTried`, `meta.secrets`, `meta.endingsSeen`.

## 6. Variables narrativas (extensibles sin tocar el motor)
Basta con `set nombre valor` en un efecto de diálogo o `state.set()`. Ejemplos ya en uso: `met_mim, trust_mim, met_pip, pip_story, met_gerald, met_null, helped_the_merchant, annex_open, opened_hidden_door, name_answer, remembered_name (Cap.6), ch1_done`.
Efectos de datos disponibles: `set, unset, inc, give, take, mem, journal, secret, sfx, emit, zone, toast, meta, npcmem, warp, chapter_done`.

---

## 7. Estructura de seis capítulos (mapas con contenido real, no vacíos)

### Cap. 1 — THE FORGOTTEN LOBBY *(★ implementado: rebanada vertical)*
Enseña: movimiento, cámara, interacción, diálogos, inventario, memoria, diario, guardado.
**Localizaciones (4):** La Habitación · El Vestíbulo Olvidado · Objetos Perdidos (tienda de Null) · La Sala Blanca (secreta).
**Personajes:** Mim, Pip, Gerald, Mr. Null, La Alta (a lo lejos), La Puerta, Pixel (secreto).
**Cadena principal:** sentarse → recuerdo de la lámpara → puerta → Mim → máquina de turnos (pide moneda inexistente) → Pip abre el anexo → Null pide su sello (puzle del sello tímido) → moneda → ficha Nº 0 → La Puerta pregunta el nombre → fin de capítulo.
**Opcional:** botón de pijama · campanilla ×5 · taburete Gerald · panel «texture not found» → Sala Blanca → dibujo → secretos.
**Memorias:** `mem_lamp`, `mem_pip_story`, `mem_mim_bunk`, `mem_drawing`.
**Duración objetivo:** 50–70 min en versión completa (con relleno de exploración real: +2 localizaciones, +2 misiones menores, +1 conversación opcional con cada NPC). *Versión actual ≈ 25–35 min (ver §15).*

### Cap. 2 — THE UPSIDE FOREST *(★ implementado)*
Bosque donde los árboles crecen hacia abajo (el «suelo» es la copa). Animales que hablan de **sucesos futuros**.
**Localizaciones (4):** El Claro Colgante · La Cañada del Revés · El Lago-Cielo · Casa de Doña Raíz. (Pendientes: Camino Corto como zona propia.)
**Cadena principal:** contar los anillos de 5 tocones (2 en el Claro, 1 antes del abismo, 1 después, 1 que guarda el lago) → cada uno da una semilla → deducir el poste del puente con los 3 cuervos → repetir al revés las luces del lago → ordenar las 5 semillas por edad en las raíces de Doña Raíz → recuerdo de la cuna → bajar por las raíces.
**Puzles (diseñados para no poder resolverse al azar):**
- *P6 Cuervos*: 5 postes, 3 cuervos con 2 afirmaciones cada uno; dos mienten en todo, uno siempre dice verdad. Solución única por lógica (el Diario recoge lo dicho). Fallar devuelve a la entrada de la cañada.
- *P7 Puente tímido*: sólo existe con los ojos cerrados junto al poste correcto.
- *P5 Anillos*: 5 semillas ordenadas por edad (1–5 anillos) en 5 raíces; si se falla las semillas vuelven. El Diario lleva el registro de anillos.
- *P14 Lago-Cielo*: Simon al revés, 3 rondas (3/4/5 luces) con secuencia aleatoria cada vez; premio: el 5.º tocón.
**Narrativa:** Zorro Ayer anuncia a la Notaria (Cap. 3) y una frase del Cap. 6. La Alta aparece de espaldas, a 10 m.
**Memoria:** `mem_forest_cradle`. **Secretos:** `s_fox, s_snail, s_rings, s_bridge, s_crow_logic, s_lake`.
**Duración:** ≈ 30–40 min en esta versión (objetivo 60–80 min).

### Cap. 3 — THE CITY THAT FORGOT («Olvidanza»)

> **IMPLEMENTADO (versión jugable, ≈30–40 min):** 4 zonas (Plaza del Registro, Mercado de Recuerdos, Calle de los Relojes, Teatro Sin Obra). Registro de nombres (P8) con pistas escritas dispersas y un chisme falso de Gerald; recuerdos como moneda (Gerald «trámite urgente», Mercadera, Hermanas Casi); decisión moral de las Casi (dar la razón a una / prestar un recuerdo propio); Orfeo y las 3:10; nombre prestado «EUSEBIO» vs. susurrar «TEO» a la fuente (`remembered_name`, `name_in_registry`). Pendiente: Tejados y Alcantarillas de Nombres, más pistas urbanas y consecuencias en Cap. 4–6.

Una ciudad cuyos habitantes olvidaron sus nombres. **Los recuerdos son moneda.** 
**Localizaciones (6):** Plaza del Registro · Mercado de Recuerdos · Calle de los Relojes · El Teatro Sin Obra · Los Tejados · Alcantarillas de Nombres.
**Sistemas:** comerciantes, **misiones secundarias** (Las Hermanas Casi; el Relojero; el Teatro), **decisiones** (vender/regalar un recuerdo: afecta a Mim y a finales), relaciones persistentes, secretos urbanos (la fuente de nombres).
**Giro:** el jugador puede **regalar un nombre** a un habitante. Entregar **el suyo** (`remembered_name`) tiene consecuencias.
**Duración:** 90–110 min (capítulo más largo, hub).

### Cap. 4 — THE CLOCKLESS PLACE («La Estación Sin Hora»)
Una región sin tiempo convencional. Los personajes aparecen en **diferentes versiones de su vida** (Mim niño/viejo).
**Localizaciones (5):** Andén 0 · Sala de Relojes Parados · Pasillo de Hospital (versión borrosa) · Vagón Dormitorio · Torre del Reloj Mudo.
**Puzles temporales:** cambian el pasado/futuro de una sala (ej. regar en el presente la planta del pasado la hace florecer en el futuro); eventos que cambian según las acciones.
**Revelación:** la verdad de «literas»: *no hubo literas*; hubo una **linterna prestada por la ventana** de la Sala 4. Mim confiesa que embelleció su recuerdo. **Consecuencia directa de `trust_mim`.**
**Duración:** 70–90 min.

### Cap. 5 — THE OTHER SIDE («La Otra Cara»)
La realidad se comporta mal: escenarios repetidos, sonido desfasado, texturas «sin cargar», NPCs que dejan de recordar. **El cuento se deshace.** El jugador comprende que su presencia tiene un significado especial.
**Localizaciones (4):** Calles Repetidas · El Teatro de las Costuras · El Archivo del Cuento · El Pasillo Infinito (el mismo, 11 veces, con 1 diferencia).
**Anomalías intencionadas** (diseño sonoro y visual): glitch de post-proceso (ya soportado: `uWarp`, `uGlitch`), música que se corta, habitaciones sin música, NPCs con diálogo desfasado.
**Clímax de Mr. Null:** el jugador **le escribe una página** (puzle de objetos «inútiles»: Eco, Martes, Gaviota inexistente).
**Duración:** 60–80 min.

### Cap. 6 — THE PLACE BETWEEN («La Sala 4»)
La Sala 4 reconstruida. Elvira llega. **Varios finales** (§9).
**Localizaciones (3):** El Pasillo de la Sala · La Sala 4 · La Habitación (de vuelta, ahora entendida).
**Duración:** 50–70 min.

### Plan de duración (honesto)
| Capítulo | Objetivo | Localizaciones | Estado |
|---|---|---|---|
| 1 | 50–70 min | 4 | **Implementado (slice ≈ 25–35 min)** |
| 2 | 60–80 | 5 | Diseñado |
| 3 | 90–110 | 6 | Diseñado |
| 4 | 70–90 | 5 | Diseñado |
| 5 | 60–80 | 4 | Diseñado |
| 6 | 50–70 | 3 | Diseñado |
| **Total** | **≈ 5,5–8,5 h** | 27 | |
La duración procede de exploración, conversaciones, puzles y secretos reales. **Prohibido** repetir tareas para alargar.

---

## 8. Puzles (todos con relación narrativa)
| Id | Mecánica | Capítulo | Estado |
|---|---|---|---|
| P1 | Sentarse → recuerdo → puerta se abre (luz = recuerdo) | 1 | ✔ |
| P2 | Moneda que **no existe** pasa por la máquina | 1 | ✔ |
| P3 | **Sello tímido**: sólo existe cuando le das la espalda | 1 | ✔ |
| P4 | Pared «texture not found»: tocarla tres veces | 1 | ✔ |
| P5 | Anillos del árbol del revés | 2 | Diseñado |
| P6 | Tres cuervos, una pista veraz | 2 | Diseñado |
| P7 | Puente que sólo existe sin mirarlo (variante P3) | 2 | Diseñado |
| P8 | Registro de nombres: asignar nombre correcto por pistas contradictorias | 3 | Diseñado |
| P9 | Relojes parados: orden temporal | 4 | Diseñado |
| P10 | Habitaciones que cambian de posición (pasillo infinito) | 5 | Diseñado |
| P11 | Puertas que necesitan recuerdos (`mem.x`) | 3/5 | Motor listo (condiciones) |
| P12 | Escribir la página de Null con objetos inútiles | 5 | Diseñado |
| P13 | Coser el final (botón) | 6 | Diseñado |

---

## 9. Finales (no se revelan sus condiciones en el juego)
Dependen de **todo el recorrido**, no de una elección en los últimos 5 minutos.
Puntuaciones internas: `bond` (Mim + Pip + Gerald + otros), `truth` (memorias clave reunidas y creídas), `kindness` (ayudas: comerciante, hermanas, relojero, Null), `secrets` (meta), `button` (conservado y usado).

1. **FINAL PRINCIPAL — «Érase una vez».** Teo recuerda su nombre (tercera palabra), reúne el cuento con Elvira, lo termina con Pip y Mim presentes. Todos cruzan juntos. *Requiere:* `remembered_name`, `bond` alto, `truth` completo, botón cosido, Null ayudado.
2. **«La Sala de Espera» (guardián).** Teo se queda como narrador: sostiene el Lugar contando. Mim se queda con él. Agridulce. *Requiere:* `bond` alto pero `truth` incompleto, o decisión final de quedarse.
3. **«Punto y aparte» (olvido en paz).** Teo acepta ser olvidado; Mim se desvanece sereno. *Requiere:* aceptar el olvido en Cap. 4 y `kindness` medio.
4. **«Solo» (final frío).** `bond` bajo: Mim desapareció antes. Teo cruza sin nadie; silencio. El Lugar, vacío. Créditos mudos.
5. **FINAL SECRETO — «Piel».** *Muy difícil.* Requiere: cartucho de Pixel, Eco, Martes, botón, dibujo (nombre completo `T-E-O` reconstruido con 3 pistas de capítulos distintos) **y** ≥3 partidas distintas (`meta.playCount≥3`). Teo recupera la piel: **quien lo recuerda es el jugador**. La pantalla muestra las partidas anteriores («Alguien vino 3 veces»). Rompe la cuarta pared con ternura, sin truco barato.

Finales vistos → `meta.endingsSeen` (afecta al menú principal).

---

## 10. Foreshadowing / pistas (cada pago tiene ≥2 pistas previas)
| Verdad | Pistas |
|---|---|
| La Habitación es un hospital | Marca de cama (C1) · lavanda y lejía en la lámpara (C1) · «Sala 4» (C4) · botón de pijama (C1) |
| Elvira = La Alta | Silueta lejana (C1) · Pip: «una señora alta que no hablaba» (C1) · Null: «tercera palabra» (C1) · De espaldas a 10 m (C2) · abrigo de hospital (C5) |
| Teo = nombre | Dibujo «T _ _ O» tachado (C1) · Notaria (C3) · tercera palabra (C6) |
| Mim miente en «literas» | Contradicción con `mem_lamp` (C1) · Null: «las literas no tienen ventana» (C3) · versión niña (C4) |
| Null = cuento a medias | Garantía «inexistente» (C1) · «Alguien dejó de contarme» (C1) · Archivo (C5) |
| Botón | Mim se queda quieto (C1) · cartel de pijamas en el Mercado (C3) · cierre (C6) |

## 11. Memoria (fragmentos)
Fragmentos que **muestran escenas** (pintadas por código), **desbloquean diálogos** (`mem.x`), **abren caminos**, **modifican relaciones** y **pueden contradecirse** (campo `contradicts`). Consultables y rejugables desde el Diario (E sobre el recuerdo). Ya hay 4; la tabla completa se amplía por capítulo (objetivo total ≈ 24).

## 12. Secretos y huevos de pascua
Niveles: **fácil / oculto / muy difícil / historia / varias partidas**. Siempre con pista justa. Registro en `src/secrets/secrets.js`; el **Archivo** (la puerta del menú, tras completar un capítulo) lista los hallados con su pista.
| Id | Nivel | Qué | Estado |
|---|---|---|---|
| `s_clock` | fácil | Reloj sin manecillas | ✔ |
| `s_bell` | fácil | Campanilla ×5 → el cartel parpadea | ✔ |
| `s_gerald` | fácil | Sentarse en Gerald | ✔ |
| `s_stare` | oculto | Mirar fijamente a Pip 25 s → reacciona | ✔ |
| `s_glitch` | oculto | Pared «texture not found» (parece un error; es intencionado) | ✔ |
| `s_quiet` | historia | Dibujo con nombre tachado | ✔ |
| `s_hum` | muy difícil | 60 s quieto en la Sala Blanca → nana | ✔ |
| `s_gbc` | muy difícil | 2.ª visita a la Sala Blanca: Pixel (esqueleto verde) | ✔ |
| `s_tall3` | historia | 3.ª visita al Vestíbulo: La Alta junto a la ventana | ✔ |
| `s_mim_again` | varias partidas | Mim recuerda partidas anteriores | ✔ |
| — | varias partidas | NPC cambia de diálogo según nº de partidas | ✔ (Mim) |
| — | varias partidas | **Una puerta aparece en el menú tras completar un capítulo** | ✔ |
| — | historia | Habitación **sin música** (Sala Blanca) | ✔ |
| — | hard | Final «Piel» | Diseñado |
Secretos multi-capítulo diseñados: el nombre T-E-O se reconstruye con pistas de C1, C3 y C4.

---

## 13. Dirección artística PS1/PSX
**Geometría:** pocos polígonos, siluetas angulosas, arquitectura de cajas. Nada moderno ni «cartoon».
**Texturas:** 32 px (procedurales), **nearest**, paletas limitadas por zona, imperfecciones controladas.
**Render (implementado):** resolución interna configurable (180/240/360/480 p) y escalado nearest; **vertex snapping**; **texturas afines** (sin corrección de perspectiva); **iluminación por vértice (Gouraud)** con hasta 6 luces puntuales; niebla lineal; **dithering ordenado Bayer 4×4 y 5 bits/canal**; transparencias *screen-door* (sin blending); sombras de «blob»; distorsión sutil por zona (`uWarp`) y glitch puntual (`uGlitch`). Tres calidades: PS1 auténtico / estándar / limpio.
**Cámara:** perspectiva inclinada (~50°), seguimiento suave con anticipación, giro limitado ±38° (← →).
**Paletas por zona:** Habitación = azules grisáceos desaturados + una luz cálida (la lámpara) · Vestíbulo = verdes oscuros, marrones, rojo apagado, luz cálida de seguridad · Tienda de Null = morados y ámbar · Sala Blanca = grises claros, casi sin color · Bosque (C2) = verdes oscuros + morados + azul desaturado · Ciudad (C3) = marrones apagados + rojos · Estación (C4) = grises/azules fríos · Otra Cara (C5) = paleta que se *rompe* (magenta/negro de «error») · Sala 4 (C6) = el cálido de la lámpara de lectura.
**UI:** cajas azul-violeta con borde claro (menús PS1), fuente pixelada VT323 (OFL), retratos 16×16, iconos 12×12 pixelados. Nada de dashboards.

## 14. Sonido
Cada zona: música propia, ambiente, pasos por suelo, sonidos de objetos, y **silencios narrativos** (la Sala Blanca no tiene música).
**Estado real:** TODO el audio actual es **síntesis WebAudio PROVISIONAL original** (pistas generativas: título, habitación, vestíbulo, tienda; ~25 efectos). **No hay archivos grabados.** Arquitectura lista para audio real: `public/assets/audio/manifest.json` (vacío) permite sustituir cualquier `music`/`sfx` por un archivo sin tocar código.

---

## 15. Estado real de implementación (v0.1.0)
✔ **Implementado y probado en navegador (Chromium headless):**
- Pipeline del modelo: FBX→GLB (19 partes rígidas, 15 articulaciones) + texturas de las 3 variantes.
- Renderer PS1 completo (ver §13), cámara, colisiones 2D, controlador (andar, correr, quieto, sentarse, interactuar, examinar, recoger, emociones).
- Cap. 1: 4 zonas, 7 NPCs/figuras, 3 puzles, 4 memorias, 7 objetos, 10 secretos, intro, fin de capítulo.
- Diálogos con retratos, elecciones, condiciones, efectos; inventario, diario (personajes/lugares/recuerdos/notas con contradicciones), memoria rejugable.
- Guardado IndexedDB: 3 ranuras + autoguardado, **checksum y copia de seguridad**, separación partida/meta/ajustes.
- Menús: título (cambia con tu progreso, puerta del Archivo), carga, nueva partida, opciones (volúmenes, resolución, escalado, calidad, sensibilidades, controles, idioma), pausa, créditos.
✘ **NO implementado todavía:** Capítulos 2–6, los 5 finales, la mayoría de misiones secundarias, audio grabado, idiomas distintos del español, la mayoría de animaciones «especiales» (sí existen: idle, andar, correr, sentarse, tumbarse/levantarse, alcanzar, recoger, examinar, alegría, tristeza, sorpresa, saludar, pensar).
⚠ **Limitación conocida:** el modelo original no trae animaciones ni rig (sólo malla estática). La animación es procedural, rígida (sin deformar piel): coherente con el estilo, pero no equivale a una animación esquelética de artista.

## 16. Arquitectura técnica
```
src/
  core/        Game (orquestador), input, config, events
  engine/      PS1Renderer (RT baja res + post dither), PS1Material (shader), Textures procedurales, CameraRig
  characters/  SkeletonActor (modelo + animador procedural), Player, NPC, Props (cuerpos de NPC)
  world/       World (zonas/transiciones), Zone, builders, props (mobiliario), collision, companions, zones/*
  dialogue/    DialogueEngine, speakers, data/*  (nodos: lines/fx/after/branch/choices/go)
  narrative/   state (partida), conditions (mini-lenguaje), effects (comandos), journalData
  inventory/   items          memory/  memories + MemoryScene
  secrets/     registro + SecretSystem        audio/  Audio (WebAudio), tracks (generativas)
  save/        storage (IndexedDB+fallback), SaveManager (checksum, backup, meta, settings)
  ui/          UI, Menu, screens (título/ranuras/opciones/pausa/inventario/diario/archivo), portraits, icons, style.css
  scenes/      TitleScene
public/assets/ models/ textures/ audio/ fonts/ environments/
tools/build-skeleton.mjs    FBX → GLB
docs/        GDD, MODEL_INSPECTION, MASTER_PROMPT
```
**Datos separados:** *partida* (GameState, serializable), *meta* (persistente entre partidas), *ajustes*.
**Despliegue:** `vite build` con `base: './'` → GitHub Pages vía GitHub Actions (`.github/workflows/deploy.yml`).

## 17. Fases (metodología)
0 GDD ✔ · 1 Prototipo visual ✔ · 2 Cap. 1 ✔ (slice) · 3 Sistemas narrativos ✔ (base) · 4 Mundo/exploración ◐ · 5 Cap. 2–6 ✘ · 6 Finales/secretos ◐ · 7 Pulido ◐ · 8 Publicación ◐ (workflow + README listos; despliegue pendiente de activar Pages).
