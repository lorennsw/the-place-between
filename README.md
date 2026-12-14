# THE PLACE BETWEEN

Aventura narrativa 3D de estética PS1/PSX, en el navegador (Three.js + Vite). Protagonista: *PSX Low Poly Skeleton* de Puck (CC0).

**Estado: prototipo vertical jugable — Capítulo 1 (vertical slice).** Capítulos 2–6, finales, audio real y otros idiomas **no existen aún**. Ver `docs/GDD.md` (diseño completo y estado honesto) y `docs/MASTER_PROMPT.md` (encargo original).

## Uso
```bash
npm install
npm run dev        # desarrollo
npm run build      # producción en dist/
npm run preview    # servir dist/
npm test           # prueba de humo (requiere build + Playwright con Chromium)
npm run build:model  # regenera el GLB desde el FBX original
```
Despliegue: GitHub Pages mediante `.github/workflows/deploy.yml` (Settings → Pages → Source: GitHub Actions). `base: './'` en Vite.

## Controles
WASD/flechas: mover · Mayús: correr · ←/→: girar cámara · E: interactuar/avanzar diálogo · 1-9: elegir opción · Esc: pausa.

## Audio
Música y SFX son **provisionales y procedurales** (WebAudio). Se pueden sustituir con ficheros listados en `public/assets/audio/manifest.json`.

## Créditos
Esqueleto: Puck (CC0) · Fuente VT323 (OFL) · Resto original.
