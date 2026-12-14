# the-place-between

THE PLACE BETWEEN
MASTER GAME DESIGN & DEVELOPMENT PROMPT
Original PS1-style 3D Narrative Adventure
Quiero que desarrolles desde cero un videojuego web completo llamado THE PLACE BETWEEN.
No quiero una demo genérica, un prototipo de combate ni una simple página web con un personaje moviéndose.
Quiero crear una aventura narrativa extensa, misteriosa, surrealista, emocional y memorable.
Tu trabajo consiste en actuar como un estudio profesional de videojuegos independiente.
Asume los siguientes roles:

* Game Director.
* Narrative Director.
* Lead Game Developer.
* 3D Artist.
* Character Artist.
* Level Designer.
* Sound Designer.
* UI/UX Designer.
* Gameplay Programmer.
* Technical Director.

Tienes libertad creativa para desarrollar el universo, pero debes respetar estrictamente la visión de este documento.
1. VISIÓN DEL PROYECTO
THE PLACE BETWEEN es una aventura narrativa 3D en tercera dimensión, con cámara top-down inclinada, estética PS1/PSX y una historia surrealista.
El jugador controla a un pequeño esqueleto que despierta en una dimensión que no debería existir.
No sabe quién es. No sabe cómo ha llegado allí. No sabe si alguna vez estuvo vivo.
El mundo está formado por lugares imposibles, recuerdos olvidados, personajes extraños, dimensiones rotas y acontecimientos que no siguen las reglas normales de la realidad.
El jugador tendrá que explorar, conocer personajes, resolver misterios, tomar decisiones y descubrir progresivamente qué está ocurriendo.
La historia debe ser el centro de la experiencia.
REFERENCIAS DE SENSACIÓN:

* La sensación de descubrimiento de los RPG narrativos clásicos.
* El humor extraño y los personajes memorables de las aventuras indie.
* La atmósfera de los juegos retro de terror psicológico.
* La exploración surrealista de los mundos oníricos.
* La melancolía de los videojuegos narrativos.

IMPORTANTE: Todo el universo, personajes, diálogos, diseños, música y acontecimientos deben ser originales. No copies elementos protegidos de otros videojuegos.
2. DIRECCIÓN ARTÍSTICA: PS1 / PSX
ESTA ES UNA DE LAS PARTES MÁS IMPORTANTES DEL PROYECTO.
Quiero que TODO el juego tenga una estética visual coherente con los videojuegos de PlayStation 1 y Nintendo 64 de finales de los años 90.
No quiero low-poly moderno. No quiero gráficos cartoon. No quiero estética de videojuego móvil. No quiero modelos realistas mezclados con personajes retro.
Quiero una estética retro auténtica.
Características obligatorias:
GEOMETRÍA:

* Modelos 3D de pocos polígonos.
* Siluetas geométricas.
* Superficies angulares.
* Arquitectura sencilla.
* Objetos con apariencia de modelos de finales de los 90.

TEXTURAS:

* Resolución baja.
* Filtrado Nearest Neighbor.
* Texturas pixeladas.
* Paletas de colores limitadas.
* Imperfecciones visuales controladas.

RENDERIZADO:

* Resolución interna configurable.
* Escalado mediante nearest-neighbor.
* Vertex snapping cuando sea viable.
* Dithering opcional.
* Niebla retro.
* Sombras sencillas.
* Iluminación atmosférica.
* Efectos de distorsión sutiles en determinadas zonas.

DIRECCIÓN DE COLOR:

* Marrones apagados.
* Grises.
* Verdes oscuros.
* Morados.
* Azules desaturados.
* Rojos apagados.
* Colores cálidos en lugares que deban transmitir seguridad.

Cada zona debe tener su propia paleta de colores.
No aplicar filtros excesivos que dificulten la lectura del escenario.
El resultado debe parecer un videojuego retro auténtico, no una captura moderna con un filtro pixelado.
3. EL PROTAGONISTA: MODELO 3D ORIGINAL
Utilizar como protagonista el modelo proporcionado por el usuario.
MODELO: https://puszke.itch.io/psx-low-poly-skeleton/devlog/1025230/new-free-model
Autor: Puck. Asset: PSX Low Poly Skeleton.
También se proporcionará una imagen de referencia del modelo.
REGLAS:

* Utilizar el modelo original como protagonista.
* No sustituirlo por geometrías primitivas.
* No recrearlo desde cero.
* No cambiar su identidad visual.
* No modificar su proporción para adaptarlo a un estilo cartoon.
* Conservar su estética original.

Antes de integrarlo, inspeccionar los archivos descargados:

* Formatos.
* Geometría.
* Texturas.
* UV.
* Materiales.
* Rig.
* Huesos.
* Animaciones.
* Escala.
* Orientación.

Respetar las condiciones de uso y licencia incluidas con el asset.
Preparar el modelo para Three.js utilizando el formato compatible más adecuado.
Si es necesario, convertirlo a GLB mediante Blender.
Crear un controlador de personaje que permita:

* Caminar.
* Correr.
* Estar quieto.
* Interactuar.
* Examinar objetos.
* Recoger objetos.
* Sentarse.
* Reaccionar emocionalmente.
* Realizar animaciones especiales.

Si el modelo no incluye animaciones, implementar animaciones sencillas mediante su rig si dispone de él, o técnicas procedurales compatibles.
No afirmar que una animación existe si todavía no está implementada.
4. HISTORIA PRINCIPAL
Título: THE PLACE BETWEEN.
PREMISA:
El protagonista despierta.
No hay suelo. No hay cielo. No hay horizonte.
Solo hay una habitación vacía.
En el centro hay una silla, una lámpara y una puerta.
El protagonista se levanta, observa sus manos y dice:
"Qué raro... juraría que ayer tenía piel."
No recuerda su nombre.
No recuerda cómo murió.
Ni siquiera sabe si alguna vez estuvo vivo.
Al atravesar la puerta descubre un lugar imposible.
Una dimensión construida con recuerdos olvidados, pensamientos abandonados, lugares que nunca existieron y personas que parecen haber sido olvidadas por la realidad.
Pero hay algo extraño.
Alguien conoce al protagonista.
Y parece llevar muchísimo tiempo esperándolo.
La historia debe desarrollarse lentamente.
No revelar el misterio principal durante las primeras horas.
El jugador debe construir teorías a través de:

* Conversaciones.
* Objetos.
* Escenarios.
* Recuerdos.
* Eventos opcionales.
* Personajes.
* Secretos.
* Contradicciones.

Quiero giros argumentales que tengan sentido cuando el jugador vuelva a recordar las pistas anteriores.
No utilizar giros aleatorios únicamente para sorprender.
El misterio debe tener una explicación narrativa coherente, aunque algunos elementos puedan quedar abiertos a interpretación.
5. TONO NARRATIVO
Mezclar cuatro emociones:

1. CURIOSIDAD: El jugador siempre quiere saber qué hay detrás de la siguiente puerta.
2. HUMOR ABSURDO: Conversaciones extrañas, personajes ridículos y situaciones inesperadas.
3. MELANCOLÍA: Momentos tranquilos, recuerdos, despedidas y personajes con historias personales.
4. INQUIETUD: Situaciones que hacen sentir que algo no funciona correctamente en el mundo.

No hacer que todos los personajes sean misteriosos, oscuros o filosóficos.
Algunos deben ser completamente absurdos.
Otros deben resultar entrañables.
Otros deben ser inquietantes sin necesidad de ser agresivos.
El contraste entre humor y emoción es fundamental.
6. ESTRUCTURA DEL MUNDO
Crear una aventura dividida en seis grandes capítulos.
CAPÍTULO 1 — THE FORGOTTEN LOBBY
El protagonista despierta en una sala de espera dimensional.
Hay una puerta flotante, una silla y una lámpara.
Conoce a los primeros personajes.
Debe enseñar:

* Movimiento.
* Cámara.
* Interacción.
* Exploración.
* Diálogos.
* Inventario.
* Guardado.

Debe establecer el tono del juego.
CAPÍTULO 2 — THE UPSIDE FOREST
Un bosque donde los árboles crecen hacia abajo.
Los animales hablan sobre acontecimientos que todavía no han sucedido.
El escenario debe contener caminos alternativos, secretos y puzles ambientales.
CAPÍTULO 3 — THE CITY THAT FORGOT
Una ciudad cuyos habitantes han olvidado sus propios nombres.
Los recuerdos tienen un valor especial.
Introducir:

* Comerciantes.
* Misiones secundarias.
* Relaciones.
* Decisiones.
* Historias personales.
* Secretos urbanos.

CAPÍTULO 4 — THE CLOCKLESS PLACE
Una región donde no existe el tiempo convencional.
Los personajes pueden encontrarse en diferentes versiones de sus vidas.
Introducir puzles temporales y acontecimientos que cambien según las acciones del jugador.
CAPÍTULO 5 — THE OTHER SIDE
Una zona donde la realidad comienza a comportarse de forma extraña.
Los escenarios, sonidos y personajes introducen anomalías cada vez más evidentes.
El jugador empieza a comprender que su presencia tiene un significado especial.
CAPÍTULO 6 — THE PLACE BETWEEN
El desenlace de la historia principal.
Resolver los misterios principales.
Permitir varios finales.
Las decisiones anteriores deben tener consecuencias.
Cada capítulo debe ser una zona extensa, desarrollada y con contenido real.
No crear seis mapas vacíos para cumplir el número de capítulos.
7. PERSONAJES SECUNDARIOS
Crear personajes originales con personalidades diferenciadas.
PERSONAJE: MIM
Un fantasma que asegura ser el mejor amigo del protagonista.
El protagonista no lo recuerda.
Es divertido, algo pesado y aparentemente inofensivo.
Su historia debe tener profundidad.
PERSONAJE: MR. NULL
Un comerciante que vende objetos que no existen.
Habla de cosas que parecen imposibles.
Puede conocer acontecimientos futuros o información que el jugador todavía no ha descubierto.
PERSONAJE: THE TALL ONE
Una figura alta y silenciosa.
Aparece en lugares lejanos.
Nunca habla.
Su presencia debe generar inquietud.
No revelar inmediatamente su identidad.
PERSONAJE: PIP
Un pequeño esqueleto que afirma que el protagonista aparece en un cuento que le contaban cuando era pequeño.
Es curioso, inocente y bastante hablador.
Crear más personajes originales para cada capítulo.
Cada personaje importante debe tener:

* Nombre.
* Diseño.
* Personalidad.
* Historia.
* Objetivos.
* Diálogos.
* Secretos.
* Reacciones a decisiones.
* Evolución narrativa.

Los NPCs deben recordar acontecimientos importantes.
Sus diálogos deben poder cambiar según el progreso.
8. SISTEMA DE DIÁLOGOS
Crear un sistema de diálogos completo.
Características:

* Caja de diálogo retro.
* Nombre del personaje.
* Retratos o expresiones cuando existan.
* Texto progresivo.
* Opciones de respuesta.
* Decisiones.
* Diálogos alternativos.
* Reacciones contextuales.
* Conversaciones opcionales.

Las decisiones deben modificar variables narrativas.
Ejemplos:

* trust_mim.
* met_pip.
* helped_the_merchant.
* opened_hidden_door.
* remembered_name.

Crear un sistema flexible para añadir variables sin modificar todo el motor.
No quiero diálogos genéricos repetidos.
Escribir conversaciones con personalidad y ritmo.
Los diálogos importantes deben estar escritos y revisados como parte de la historia, no generados aleatoriamente.
9. SISTEMA DE EXPLORACIÓN
El jugador debe poder recorrer libremente las zonas disponibles.
Controles:

* WASD: movimiento.
* SHIFT: correr.
* E: interactuar.
* ESC: pausa.
* Ratón: selección de opciones cuando corresponda.

Implementar:

* Colisiones.
* Obstáculos.
* Puertas.
* Transiciones.
* Objetos interactivos.
* Elementos examinables.
* Caminos secundarios.
* Habitaciones ocultas.

La cámara debe seguir al protagonista suavemente.
Debe ser una cámara 3D top-down inclinada.
No quiero una cámara ortográfica completamente plana.
El jugador debe apreciar la profundidad de los escenarios.
Permitir ajustar la sensibilidad de movimiento y la cámara.
10. INVENTARIO Y COLECCIONABLES
Crear un inventario con:

* Objetos.
* Llaves.
* Fragmentos de memoria.
* Herramientas.
* Coleccionables.
* Objetos extraños.
* Elementos relacionados con misiones.

Cada objeto importante debe tener una descripción original.
Algunos objetos aparentemente inútiles deben tener utilidad narrativa muchas horas después.
No todos los objetos deben ser intercambiables o vendibles.
11. SISTEMA DE MEMORIA
Implementar un sistema de fragmentos de memoria.
Los recuerdos pueden:

* Mostrar escenas.
* Desbloquear diálogos.
* Modificar relaciones.
* Abrir caminos.
* Cambiar acontecimientos.
* Revelar información del pasado.

Algunos recuerdos pueden contradecirse.
El jugador debe poder construir sus propias teorías.
Los fragmentos importantes deben poder consultarse en un diario.
12. PUZLES
Crear puzles originales que utilicen las reglas extrañas de cada dimensión.
Ejemplos:

* Objetos que existen solamente cuando no los miras.
* Habitaciones que cambian de posición.
* Puertas que necesitan recuerdos.
* Símbolos repartidos entre escenarios.
* Personajes que dicen pistas contradictorias.
* Elementos que solamente pueden manipularse desde otra dimensión.

Los puzles deben estar integrados en la narrativa.
Evitar puzles arbitrarios que no tengan relación con el mundo.
13. EASTER EGGS Y SECRETOS
Esta sección es PRIORITARIA.
Quiero que el juego recompense la curiosidad.
Implementar un sistema de secretos mediante variables y condiciones.
Ejemplos:

* Un NPC recuerda conversaciones de partidas anteriores.
* Una habitación cambia si se visita varias veces.
* Un personaje modifica sus diálogos dependiendo del número de partidas.
* Una puerta aparece en el menú principal tras completar un capítulo.
* Una habitación no tiene música.
* Un NPC habla de acontecimientos que sucederán mucho después.
* Un objeto aparentemente inútil tiene importancia en el desenlace.
* Un secreto requiere encontrar pistas en capítulos diferentes.
* Un personaje reacciona si el jugador permanece demasiado tiempo observándolo.
* Algunos escenarios contienen elementos que parecen errores del juego, pero son acontecimientos intencionados.

Crear secretos de diferentes niveles:

* Fáciles de descubrir.
* Ocultos.
* Muy difíciles.
* Relacionados con la historia.
* Relacionados con múltiples partidas.

No todos los easter eggs deben ser terroríficos.
Algunos deben ser divertidos, otros emotivos y otros inquietantes.
No hacer secretos imposibles sin pistas.
14. SISTEMA DE GUARDADO
Implementar un sistema completo.
Características:

* Varias ranuras de guardado.
* Guardado automático.
* Guardado manual.
* Variables narrativas persistentes.
* Objetos.
* Relaciones.
* Capítulos.
* Decisiones.
* Secretos.
* Tiempo jugado.
* Número de partidas.

Utilizar IndexedDB o una solución local equivalente.
El sistema debe permitir que acontecimientos posteriores reconozcan partidas anteriores.
No borrar los datos persistentes al comenzar una nueva partida.
Separar correctamente:

* Datos de la partida actual.
* Datos persistentes entre partidas.
* Ajustes del usuario.

Implementar protección frente a partidas corruptas.
15. SISTEMA DE SONIDO
Crear una identidad sonora original.
Cada capítulo debe tener:

* Música ambiental.
* Temas musicales propios.
* Sonidos ambientales.
* Efectos de interacción.
* Pasos.
* Sonidos de objetos.
* Sonidos especiales.
* Silencios narrativos.

La música debe adaptarse a los acontecimientos.
Algunas habitaciones deben estar completamente en silencio.
No utilizar música protegida de otros videojuegos.
Si no hay archivos de audio disponibles, crear la arquitectura para incorporarlos posteriormente y utilizar sonidos originales provisionales claramente identificados.
No fingir que existe audio implementado si no se reproduce.
16. INTERFAZ Y MENÚS
Crear una interfaz coherente con la estética PS1.
MENÚ PRINCIPAL:

* NEW GAME.
* CONTINUE.
* LOAD GAME.
* OPTIONS.
* CREDITS.

MENÚ DE PAUSA:

* RESUME.
* INVENTORY.
* JOURNAL.
* SETTINGS.
* SAVE.
* MAIN MENU.

INVENTARIO: Interfaz retro con iconos pixelados y descripciones.
DIARIO: Registrar personajes, lugares, recuerdos y acontecimientos.
OPCIONES:

* Volumen.
* Resolución.
* Escalado retro.
* Calidad gráfica.
* Sensibilidad.
* Controles.
* Idioma.

El menú principal debe tener personalidad.
Debe poder cambiar sutilmente según la progresión del jugador.
No utilizar interfaces modernas tipo dashboard.
17. MOTOR Y TECNOLOGÍA
El juego será una aplicación web single-player.
No implementar multiplayer.
No necesitamos servidor de partidas.
TECNOLOGÍAS:

* Three.js para renderizado 3D.
* JavaScript o TypeScript.
* Vite.
* HTML5.
* CSS3.
* IndexedDB para persistencia.

HOSTING:

* GitHub para repositorio.
* GitHub Pages para frontend.

El juego debe funcionar directamente desde el navegador.
Preparar correctamente las rutas y assets para GitHub Pages.
Utilizar arquitectura modular.
ESTRUCTURA ORIENTATIVA:
src/ core/ engine/ scenes/ world/ characters/ dialogue/ narrative/ inventory/ puzzles/ secrets/ memory/ save/ audio/ ui/ systems/
public/ assets/ models/ textures/ audio/ fonts/ environments/
No crear un único archivo gigante.
18. DURACIÓN Y CONTENIDO
La duración objetivo de una primera partida es de aproximadamente 5-8 horas.
No quiero que el juego se termine en diez minutos.
La duración debe venir de:

* Historia principal.
* Exploración.
* Conversaciones.
* Misiones secundarias.
* Puzles.
* Recuerdos.
* Personajes.
* Eventos opcionales.
* Secretos.
* Finales alternativos.

Crear una planificación realista del contenido.
Cada capítulo debe tener suficientes localizaciones, personajes y acontecimientos para justificar su existencia.
No repetir tareas artificialmente para alargar el juego.
No contar escenas de relleno como contenido.
Antes de implementar todos los capítulos, crear un documento de diseño que especifique el contenido narrativo previsto y su duración estimada.
19. FINALES
Crear varios finales.
Las decisiones del jugador deben influir en ellos.
No quiero que los finales dependan únicamente de una elección en los últimos cinco minutos.
Deben tener en cuenta:

* Relaciones.
* Recuerdos.
* Secretos.
* Decisiones.
* Personajes ayudados.
* Acontecimientos descubiertos.
* Acciones realizadas durante toda la aventura.

Crear:

* Un final principal.
* Finales alternativos.
* Un final secreto muy difícil de descubrir.

No revelar las condiciones de los finales en el juego.
20. CALIDAD TÉCNICA
Requisitos obligatorios:

* Movimiento fluido.
* Colisiones correctas.
* Cámara estable.
* Transiciones sin errores.
* Modelos correctamente cargados.
* Gestión de recursos.
* Guardado fiable.
* Diálogos funcionales.
* Decisiones persistentes.
* Menús funcionales.
* Sin errores de consola.
* Sin botones decorativos.
* Sin referencias a archivos inexistentes.
* Sin escenas vacías.
* Sin funcionalidades importantes simuladas.

Optimizar para navegadores de escritorio.
21. METODOLOGÍA DE DESARROLLO
Trabaja por fases.
No intentes construir todo de golpe.
FASE 0 — GAME DESIGN DOCUMENT
Antes de programar, crear:

* Historia general.
* Misterio central.
* Cronología.
* Personajes.
* Relaciones.
* Capítulos.
* Acontecimientos.
* Decisiones.
* Finales.
* Secretos.
* Dirección artística.
* Plan de duración.
* Arquitectura técnica.

Planificar el misterio central con una explicación coherente y mantenerla consistente durante toda la historia.
FASE 1 — PROTOTIPO VISUAL
Crear:

* Motor Three.js.
* Cámara.
* Iluminación.
* Renderizado PS1.
* Terreno.
* Protagonista original.
* Movimiento.
* Colisiones.

Construir una pequeña escena jugable que permita comprobar la dirección artística.
FASE 2 — PRIMER CAPÍTULO
Desarrollar THE FORGOTTEN LOBBY completamente.
Debe incluir:

* Escenario.
* Personajes.
* Diálogos.
* Interacciones.
* Eventos.
* Primeros secretos.
* Guardado.

FASE 3 — SISTEMAS NARRATIVOS
Implementar:

* Diálogos.
* Decisiones.
* Relaciones.
* Memoria.
* Inventario.
* Diario.
* Guardado persistente.

FASE 4 — MUNDO Y EXPLORACIÓN
Implementar:

* Transiciones.
* Zonas.
* Puertas.
* Objetos.
* Puzles.
* Eventos especiales.

FASE 5 — RESTO DE CAPÍTULOS
Desarrollar progresivamente los cinco capítulos restantes.
FASE 6 — FINALES Y SECRETOS
Implementar:

* Finales alternativos.
* Final secreto.
* Eventos entre partidas.
* Easter eggs.
* Contenido opcional.

FASE 7 — PULIDO
Mejorar:

* Animaciones.
* Iluminación.
* Sonido.
* Rendimiento.
* Interfaz.
* Detalles ambientales.

FASE 8 — PUBLICACIÓN
Preparar:

* Build de producción.
* GitHub Actions.
* GitHub Pages.
* README.
* Instrucciones de instalación.
* Documentación.

Después de cada fase, ejecutar pruebas y corregir errores.
22. REGLAS ABSOLUTAS
NO QUIERO:

* Un juego de oleadas.
* Un juego centrado en matar enemigos.
* Multiplayer.
* Un RPG medieval genérico.
* Un protagonista cartoon.
* Modelos 3D modernos.
* Una estética low-poly de móvil.
* Mapas enormes y vacíos.
* Diálogos genéricos.
* Misiones repetitivas.
* Secretos sin sentido.
* Una historia que se explique de golpe.
* Un juego de diez minutos.
* Una copia de otro videojuego.

SÍ QUIERO:

* Una historia profunda.
* Un mundo extraño.
* Personajes inolvidables.
* Humor absurdo.
* Momentos emotivos.
* Misterios.
* Exploración.
* Decisiones.
* Secretos.
* Una estética PS1 auténtica.
* Un protagonista con personalidad.
* Una experiencia que deje al jugador pensando.

23. PRIMERA TAREA
Empieza por inspeccionar el modelo del esqueleto que te he proporcionado.
No empieces creando personajes alternativos.
Después crea el GAME DESIGN DOCUMENT completo.
Finalmente, desarrolla la primera escena jugable.
Quiero poder abrir el juego en el navegador, controlar al esqueleto original, caminar por un escenario retro PS1 e interactuar con al menos un personaje.
No avances a producir todos los capítulos hasta que la dirección artística del primer escenario esté bien establecida.
No te limites a explicarme cómo lo harías: trabaja sobre los archivos del proyecto si tienes acceso a ellos.
No inventes que has probado o completado funcionalidades que no hayas ejecutado.
Si falta algún recurso, indícalo y prepara una solución provisional coherente con la dirección artística.
OBJETIVO FINAL:
Crear THE PLACE BETWEEN, una aventura narrativa 3D PS1 original, extensa, surrealista y emocional, con un universo propio, personajes memorables, misterios, secretos y múltiples finales.
Quiero que el jugador termine la aventura y siga pensando en ella días después.
Este proyecto debe sentirse como un videojuego perdido de PlayStation 1 que alguien ha encontrado misteriosamente en una caja vieja.
