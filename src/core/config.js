export const VERSION = '0.1.0';
export const asset = (p) => `${import.meta.env.BASE_URL}assets/${p}`;

export const DEFAULT_SETTINGS = {
  volMaster: 0.8, volMusic: 0.6, volSfx: 0.8,
  resolution: 300,       // altura interna en píxeles (anchura según aspecto)
  scaling: 'fill',       // 'fill' | '43'  (escalado retro: rellenar o 4:3 con barras)
  quality: 'auth',       // 'auth' = snapping+afín+dither | 'std' = snapping+dither | 'clean' = sin efectos PS1
  moveSens: 1.0,         // multiplicador de velocidad de movimiento
  camSens: 1.0,          // velocidad de giro y suavizado de cámara
  textSpeed: 1.0,
  lang: 'es',
};
export const RESOLUTIONS = [180, 240, 300, 360, 480];
export const QUALITIES = ['auth', 'std', 'clean'];
export const QUALITY_NAMES = { auth: 'PS1 AUTÉNTICO', std: 'PS1 ESTÁNDAR', clean: 'LIMPIO' };
export const SLOTS = 3;
