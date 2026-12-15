// Registro de secretos. Niveles: easy | hidden | hard | story | meta (múltiples partidas).
// `hint` es la pista (pista visible en el ARCHIVO tras descubrirlo). Nunca se muestra el cómo antes de descubrirlo.
export const SECRETS = {
  s_clock:   { level: 'easy',   title: 'La hora de nadie',     hint: 'Un reloj sin manecillas marca algo si lo miras con ganas.' },
  s_bell:    { level: 'easy',   title: 'Ding ×5',              hint: 'La paciencia en una campanilla tiene límite. Cinco.' },
  s_gerald:  { level: 'easy',   title: 'Mi puesto',            hint: 'Todos los asientos son para sentarse. Todos.' },
  s_stare:   { level: 'hidden', title: 'Contacto visual',      hint: 'Hay quien no soporta que lo miren. Y hay quien sí.' },
  s_glitch:  { level: 'hidden', title: 'Texture not found',    hint: 'No todo error es un error.' },
  s_quiet:   { level: 'story',  title: 'Un nombre tachado',    hint: 'Hay una sala sin ruido. Hay un dibujo en ella.' },
  s_hum:     { level: 'hard',   title: 'La nana',              hint: 'El silencio contesta, si le das tiempo.' },
  s_gbc:     { level: 'hard',   title: 'Otra memoria',         hint: 'La segunda vez que vuelves a un sitio, a veces ya no es el mismo.' },
  s_tall3:   { level: 'story',  title: 'Cada vez más cerca',   hint: 'Quien te mira desde lejos, se acerca cuando no lo ves.' },
  s_fox:      { level: 'hidden', title: 'Titular de mañana',    hint: 'Pídele a un reportero la noticia que aún no ha ocurrido.' },
  s_snail:    { level: 'hidden', title: 'Llegar antes de salir', hint: 'Hay quien se pasa de atajo. Pregúntale por el corto más de una vez.' },
  s_crow_hint: { level: 'easy',  title: 'El cuervo tímido',     hint: 'La verdad a veces se dice bajito.' },
  s_crow_logic: { level: 'hard', title: 'Lógica de cuervos',   hint: 'Cruza el puente sin equivocarte de poste ni una vez.' },
  s_lake:     { level: 'hard',   title: 'Reflejo sin una onda',  hint: 'Hay lagos que se dejan resolver a la primera.' },
  s_rings:    { level: 'story',  title: 'Leer del revés',       hint: 'Los años de un árbol caído se cuentan al otro lado.' },
  s_bridge:   { level: 'story',  title: 'Un puente tímido',     hint: 'Hay cosas que sólo existen cuando no las miras.' },
  s_mim_again: { level: 'meta', title: 'Otra vez por aquí',    hint: 'Algunos te recuerdan de otras partidas.' },
};
