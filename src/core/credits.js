// Atribuciones de material de terceros. UN SOLO sitio: lo usan la pantalla CREDITS, los créditos finales y el README.
// ⚠ WITCH_MODEL: la licencia es CC BY 4.0 (exige nombrar al autor). Rellenar título, autor y enlace reales antes de publicar.
export const WITCH_MODEL = {
  title: '[TÍTULO DEL MODELO — PENDIENTE]', author: '[AUTOR — PENDIENTE]', url: '[ENLACE DE ORIGEN — PENDIENTE]',
  license: 'Creative Commons Attribution 4.0 International (CC BY 4.0)', licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
  changes: 'Modificado para este juego: reducido de ~50.000 a 4.500 triángulos, sombreado plano, pintado por regiones con paleta plana, escalado y reorientado.',
};
export const SKELETON_MODEL = { title: 'PSX Low Poly Skeleton', author: 'Puck', url: 'puszke.itch.io', license: 'CC0 (dominio público)' };
// líneas de los créditos finales: [texto, tipo] — tipo: 'h' título, 'n' normal, 's' pequeño
export function endCreditsLines(version) {
  const W = WITCH_MODEL;
  return [
    ['THE PLACE BETWEEN', 'h'], ['v' + version, 's'], ['', 'n'],
    ['HISTORIA, DISEÑO, CÓDIGO, ARTE Y SONIDO', 'h'], ['Originales de este proyecto', 'n'], ['', 'n'],
    ['PROTAGONISTA', 'h'], [`«${SKELETON_MODEL.title}» por ${SKELETON_MODEL.author}`, 'n'], [`${SKELETON_MODEL.license} · ${SKELETON_MODEL.url}`, 's'], ['', 'n'],
    ['MR. NULL — LA BRUJA', 'h'], [`«${W.title}» por ${W.author}`, 'n'], [W.url, 's'], [`Licencia: ${W.license}`, 's'], [W.licenseUrl, 's'], [W.changes, 's'], ['', 'n'],
    ['TIPOGRAFÍA', 'h'], ['VT323 por Peter Hull (SIL OFL 1.1)', 'n'], ['', 'n'],
    ['TECNOLOGÍA', 'h'], ['Three.js (MIT) · Vite (MIT) · meshoptimizer (MIT)', 'n'], ['', 'n'],
    ['AUDIO', 'h'], ['Música y efectos provisionales, sintetizados en tiempo real', 'n'], ['', 'n'],
    ['GRACIAS POR JUGAR', 'h'], ['', 'n'],
  ];
}
