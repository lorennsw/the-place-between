// Prueba de humo: arranca vite preview (hay que haber hecho `npm run build`), abre el juego en Chromium
// headless (Playwright debe estar instalado), empieza partida, ejecuta el flujo básico y comprueba
// guardado, recuperación de partida corrupta y ausencia de errores de consola.
import { createRequire } from 'module';
import { spawn, execSync } from 'child_process';
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch {
  ({ chromium } = require(require.resolve('playwright', { paths: [execSync('npm root -g').toString().trim()] })));
}
const PORT = 4173 + Math.floor(Math.random() * 500);
const srv = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'ignore', detached: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log((c ? 'OK   ' : 'FAIL ') + m); if (!c) fails++; };
try {
  for (let i = 0; i < 60; i++) { try { if ((await fetch(`http://localhost:${PORT}/`)).ok) break; } catch {} await sleep(500); }   // esperar a que vite preview responda
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 960, height: 600 } });
  const errors = [];
  p.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(`http://localhost:${PORT}/`);
  await p.waitForFunction(() => window.__game?.mode === 'title', null, { timeout: 30000 });
  ok(true, 'título cargado');
  await sleep(1500); await p.keyboard.press('Enter'); await sleep(1200); await p.keyboard.press('Enter');
  await p.waitForFunction(() => window.__game.mode === 'play', null, { timeout: 20000 });
  ok(true, 'partida nueva en modo play');
  await sleep(3000);
  const ev = (f) => p.evaluate((f) => eval(f), f);
  ok(await ev('!!__game.player'), 'protagonista (esqueleto GLB) cargado');
  await p.evaluate(() => { setTimeout(() => { __game.state.give('button'); __game.state.set('marker', 7); __game.save(1); }, 0); });
  await sleep(1000);
  ok(await ev('__game.saves.read(1).then(r=>!!r.data)'), 'guardado en ranura 1 legible');
  await p.evaluate(() => { setTimeout(() => __game.save(1), 0); }); await sleep(800);
  // corromper la ranura 1 directamente en IndexedDB y comprobar la recuperación desde la copia
  await p.evaluate(() => new Promise((res, rej) => {
    const rq = indexedDB.open('the-place-between');
    rq.onerror = () => rej(rq.error);
    rq.onsuccess = () => {
      const db = rq.result, tx = db.transaction('saves', 'readwrite'), os = tx.objectStore('saves');
      const g = os.get('1');
      g.onsuccess = () => { const e = g.result; e.payload = e.payload.slice(0, -5) + 'XXXXX'; os.put(e, '1'); };
      tx.oncomplete = () => { db.close(); res(); }; tx.onerror = () => rej(tx.error);
    };
  }));
  ok(await ev('__game.saves.read(1).then(r=>!!r.data&&r.recovered===true)'), 'ranura corrupta recuperada desde copia');
  await p.evaluate(() => { setTimeout(() => { __game.state.set('marker', 0); __game.loadGame(1); }, 0); });
  await p.waitForFunction(() => window.__game.state.vars.marker === 7, null, { timeout: 15000 }).catch(() => {});
  ok(await ev('__game.state.vars.marker===7&&__game.state.items.includes("button")'), 'carga restaura estado');
  ok(errors.length === 0, 'sin errores de consola' + (errors.length ? ': ' + errors.join(' | ') : ''));
  await b.close();
} catch (e) { console.error(e); fails++; }
try { process.kill(-srv.pid); } catch { srv.kill(); }   // matar el grupo: npx deja un proceso hijo vivo
process.exit(fails ? 1 : 0);
