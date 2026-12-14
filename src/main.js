import * as THREE from 'three';
import './ui/style.css';
import { Game } from './core/Game.js';
import { asset } from './core/config.js';

THREE.ColorManagement.enabled = false;   // valores de color "crudos": paleta PS1 controlada a mano
async function start() {
  try {
    const font = new FontFace('VT323', `url(${asset('fonts/vt323.woff2')})`); await font.load(); document.fonts.add(font);
  } catch (e) { console.warn('[fuente] no se pudo cargar VT323, uso monoespaciada', e); }
  const game = new Game(); window.__game = game;   // útil para depuración y pruebas
  await game.boot();
}
start().catch((e) => { console.error(e); const b = document.getElementById('boot'); if (b) b.innerHTML = '<div>ERROR</div><div class="sub">' + String(e.message || e) + '</div>'; });
