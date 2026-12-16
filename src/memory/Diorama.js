import * as THREE from 'three';
import { Zone } from '../world/Zone.js';
import { tex } from '../engine/Textures.js';
import { mat, mesh, boxGeo } from '../world/builders.js';
import { setLighting, setPointLights } from '../engine/PS1Material.js';
import { SkeletonActor, loadSkeletonGLB, loadSkeletonTexture } from '../characters/SkeletonActor.js';
import { buildGhost } from '../characters/Props.js';

// Fragmentos de memoria como dioramas 3D con el mismo motor PS1 (cámara lenta, luz propia, esqueleto original).
const box = (g, w, h, d, map, x, y, z, o = {}) => { const m = mesh(boxGeo(w, h, d, o.tile || 1), mat(map, o.m || {}), x, y + h / 2, z); g.add(m); return m; };
// figura adulta de cuidadora/abuela hecha con cajas (silueta sentada, de espaldas a la cámara si se quiere)
function adult(g, x, y, z, rot = 0, col = 0x4a3a52) {
  const f = new THREE.Group(); f.position.set(x, y, z); f.rotation.y = rot;
  box(f, 0.5, 0.5, 0.36, tex.cloth(col), 0, 0.5, 0); box(f, 0.5, 0.18, 0.6, tex.cloth(col), 0, 0.42, 0.25);       // torso y muslos sentada
  box(f, 0.14, 0.4, 0.14, tex.cloth(col), -0.18, 0, 0.5); box(f, 0.14, 0.4, 0.14, tex.cloth(col), 0.18, 0, 0.5);    // piernas
  box(f, 0.32, 0.32, 0.3, tex.solid(0xcaa882), 0, 1.0, 0.02); box(f, 0.36, 0.14, 0.34, tex.solid(0xd8d4d0), 0, 1.22, 0.0); // cabeza y pelo gris
  g.add(f); return f;
}
const SCENES = {
  // la cuna con la lámpara colgada (recuerdo del Cap. 2)
  cradle(z, g, o) {
    z.floor({ w: 14, d: 14, map: tex.wood(0x6b4a32), tile: 2 });
    box(g, 14, 4, 0.2, tex.solid(0x26222e), 0, 0, -3);
    const wood = tex.wood(0xc8a070);
    box(g, 1.3, 0.1, 2.0, wood, 0, 0.35, 0); box(g, 1.2, 0.12, 1.8, tex.cloth(0xe8e0d0), 0, 0.45, 0);
    for (const x of [-0.6, 0.6]) for (let i = 0; i < 6; i++) box(g, 0.05, 0.5, 0.05, wood, x, 0.55, -0.85 + i * 0.34);
    box(g, 0.05, 0.08, 1.9, wood, -0.6, 1.05, 0); box(g, 0.05, 0.08, 1.9, wood, 0.6, 1.05, 0);
    box(g, 0.5, 0.18, 0.4, tex.cloth(0xb8c8e0), 0, 0.57, -0.5);                       // la mantita
    box(g, 0.03, 1.7, 0.03, tex.solid(0x2a2018), 0, 1.15, 0.2);                       // el cordón
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.34, 0.34, 6), mat(tex.solid(0xe8d098), { emissive: 0xa07830 })); sh.position.set(0, 1.05, 0.2); g.add(sh); o.shade = sh;
    z.light(0, 1.0, 0.4, 0xffc070, 7, 1.9, 0.05);
    o.actor.root.position.set(-1.5, 0.02 + 0.406 - 0.185, 0.4); o.actor.root.rotation.y = 1.1; o.actor.root.scale.setScalar(0.8); o.actor.snap('sit');
    return { ambient: 0x1a1830, sun: 0x000000, fog: 0x05050e, fogNear: 6, fogFar: 15, off: 0.2, cam(t) { return [Math.sin(t * 0.2) * 0.8 + 0.6, 2.2, 4.4, 0, 0.8, 0]; }, tick(t) { o.shade.position.x = Math.sin(t * 1.2) * 0.04; o.shade.rotation.z = Math.sin(t * 1.2) * 0.06; } };
  },
  // la mesa de los limones (recuerdo del Cap. 3)
  lemons(z, g, o) {
    z.floor({ w: 14, d: 14, map: tex.wood(0x7a5a3a), tile: 2 });
    box(g, 14, 4, 0.2, tex.solid(0xd8c898), 0, 0, -3);
    const wood = tex.wood(0xc8a070);
    box(g, 2.2, 0.1, 1.2, wood, 0, 0.7, 0); for (const [x, zz] of [[-1, -0.5], [1, -0.5], [-1, 0.5], [1, 0.5]]) box(g, 0.1, 0.7, 0.1, wood, x, 0, zz);
    for (let i = 0; i < 7; i++) box(g, 0.2, 0.14, 0.2, tex.solid(0xf0d848), -0.7 + (i % 4) * 0.45, 0.8 + (i > 3 ? 0.14 : 0), (i % 2) * 0.25 - 0.1);
    box(g, 0.5, 0.2, 0.5, tex.solid(0xe8e0d0), 0.6, 0.8, 0.2);
    z.light(0, 2.2, 1.0, 0xffe8a0, 8, 1.8, 0.05);
    o.actor.root.position.set(-1.9, 0, 0.9); o.actor.root.rotation.y = 1.0; o.actor.root.scale.setScalar(0.9); o.actor.snap('idle');
    return { ambient: 0x3a3020, sun: 0x000000, fog: 0x14100a, fogNear: 6, fogFar: 15, off: 0.2, cam(t) { return [Math.sin(t * 0.2) * 0.6 + 0.4, 2.0, 4.6, 0, 0.9, 0]; }, tick() {} };
  },
  // la abuela lee junto a la cama de hospital; Teo (el esqueleto) escucha
  lamp(z, g, o) {
    z.floor({ w: 14, d: 14, map: tex.tile ? tex.tile(0x7a8088) : tex.stone(0x6a7078), tile: 2 });
    box(g, 14, 4, 0.2, tex.solid(0x3a4048), 0, 0, -3.5); box(g, 0.2, 4, 14, tex.solid(0x343a42), -4, 0, 0);
    const white = tex.solid(0xdcdce6), metal = tex.metal(0x9a9aa8);
    box(g, 1.3, 0.12, 2.5, metal, 0, 0.45, 0); box(g, 1.2, 0.22, 2.4, white, 0, 0.57, 0); box(g, 0.7, 0.14, 0.5, tex.solid(0xf4f4ff), 0, 0.79, -0.85);
    box(g, 1.3, 0.7, 0.1, metal, 0, 0.45, -1.28); box(g, 1.3, 0.55, 0.1, metal, 0, 0.45, 1.28);
    box(g, 1.2, 0.1, 0.8, tex.cloth(0x7a8ab0), 0, 0.77, 0.8);                    // manta
    o.actor.root.position.set(0, 0.98, 0.5); o.actor.root.rotation.y = 0; o.actor.snap('lie'); o.actor.root.scale.setScalar(0.9);
    adult(g, 1.55, 0, 0.2, -Math.PI / 2);                                           // sentada a su lado
    box(g, 0.34, 0.04, 0.26, tex.solid(0xc8a060), 1.45, 0.78, 0.3);                  // libro
    const lampBase = box(g, 0.05, 1.2, 0.05, tex.metal(0x4a4640), 2.4, 0, -0.6), shade = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.3, 0.32, 6), mat(tex.solid(0xe8d098), { emissive: 0xa07830 })); shade.position.set(2.4, 1.32, -0.6); g.add(shade);
    box(g, 0.8, 0.5, 0.6, tex.wood(0x6b4a32), 2.4, 0, -0.6, { tile: 1 }); lampBase.position.y += 0.5; shade.position.y += 0.5;
    z.light(2.2, 1.9, -0.4, 0xffb860, 8, 1.7, 0.04);
    return { ambient: 0x1a1c30, sun: 0x000000, fog: 0x05050e, fogNear: 6, fogFar: 16, cam(t) { const a = Math.sin(t * 0.18) * 0.35; return [-3.0 + Math.sin(a) * 1.2, 3.4, 3.1 + Math.cos(a) * 0.6, 0.7, 0.85, -0.1]; } };
  },
  // literas: Teo arriba, Mim abajo con la linterna
  bunk(z, g, o) {
    z.floor({ w: 14, d: 14, map: tex.wood(0x4a3a2c), tile: 2 });
    box(g, 14, 4, 0.2, tex.solid(0x2a2a3c), 0, 0, -3); const wood = tex.wood(0x7a5a3c);
    for (const [x, zz] of [[-1.2, -1], [1.2, -1], [-1.2, 1], [1.2, 1]]) box(g, 0.14, 2.1, 0.14, wood, x, 0, zz);
    box(g, 2.5, 0.12, 2.2, wood, 0, 0.35, 0); box(g, 2.5, 0.12, 2.2, wood, 0, 1.4, 0);
    box(g, 2.3, 0.14, 2.0, tex.cloth(0x4a2a5a), 0, 0.47, 0); box(g, 2.3, 0.14, 2.0, tex.cloth(0x2a3a6a), 0, 1.52, 0);
    box(g, 2.3, 0.04, 2.0, tex.cloth(0x6a5a8a), 0, 1.66, 0.2);
    o.actor.root.position.set(0.3, 1.66, 0.7); o.actor.root.rotation.y = 0; o.actor.snap('lie'); o.actor.root.scale.setScalar(0.8);
    o.ghost = buildGhost(); o.ghost.position.set(-0.4, 0.7, 0.3); o.ghost.rotation.y = 0.3; o.ghost.scale.setScalar(0.55); g.add(o.ghost);
    o.flash = z.light(-0.2, 1.1, 0.7, 0xfff2b0, 5, 1.6, 0);
    return { ambient: 0x14142a, sun: 0x000000, fog: 0x06060f, off: 0.2, fogNear: 5, fogFar: 14, cam(t) { return [Math.sin(t * 0.2) * 1.2 + 0.4, 1.9, 6.8, 0, 0.95, 0]; },
      tick(t) { o.flash.intensity = Math.sin(t * 2.2) > -0.35 ? 1.6 : 0.05; o.ghost.position.y = 0.72 + Math.sin(t * 1.3) * 0.05; } };
  },
  // Pip cuenta el cuento: el libro abierto con luz cálida, el esqueleto sentado escuchando
  story(z, g, o) {
    z.floor({ w: 14, d: 14, map: tex.wood(0x5a4030), tile: 2 });
    box(g, 14, 4, 0.2, tex.solid(0x2c2438), 0, 0, -3.4);
    box(g, 3.2, 0.04, 3.2, tex.cloth(0x7a3b4a), 0, 0.02, 0, { tile: 1 });          // alfombra
    box(g, 0.7, 0.05, 0.5, tex.solid(0xe6dcc0), -0.36, 0.06, 0.9); box(g, 0.7, 0.05, 0.5, tex.solid(0xdcd2b4), 0.36, 0.06, 0.9);   // libro abierto
    const pages = tex.sign('ÉRASE UNA VEZ', { w: 32, h: 16, size: 8, bg: 0xe6dcc0, fg: 0x5a4a30, border: false }); const pg = mesh(new THREE.PlaneGeometry(0.64, 0.4), mat(pages), -0.36, 0.1, 0.9); pg.rotation.x = -Math.PI / 2; g.add(pg);
    o.actor.root.position.set(-1.0, 0.02, 0.0); o.actor.root.rotation.y = 0.6; o.actor.setState('sit'); o.actor.root.position.y = 0.02 + 0.406 - 0.185 + 0.0;
    box(g, 0.5, 0.18, 0.5, tex.cloth(0x4a6a5a), -1.0, 0, 0, { tile: 1 });          // cojín
    // Pip: silueta infantil con coleta, de frente
    const p = new THREE.Group(); p.position.set(1.0, 0, 0.0); p.rotation.y = -0.7; box(p, 0.4, 0.4, 0.26, tex.cloth(0xc0a040), 0, 0.2, 0); box(p, 0.3, 0.3, 0.28, tex.solid(0xd8b894), 0, 0.62, 0); box(p, 0.34, 0.14, 0.3, tex.solid(0x3a2a22), 0, 0.84, -0.02); box(p, 0.08, 0.3, 0.08, tex.solid(0x3a2a22), 0.18, 0.5, -0.14);
    g.add(p); o.pip = p;
    z.light(0, 1.3, 0.9, 0xffd890, 7, 1.7, 0.03);
    return { ambient: 0x201a2c, sun: 0x000000, fog: 0x080610, fogNear: 6, fogFar: 15, cam(t) { const a = Math.sin(t * 0.17) * 0.3; return [Math.sin(a) * 5, 2.2, Math.cos(a) * 5 + 0.4, 0, 0.35, 0.2]; },
      tick(t) { o.pip.position.y = Math.abs(Math.sin(t * 2.4)) * 0.03; o.pip.rotation.z = Math.sin(t * 1.2) * 0.04; } };
  },
  // el dibujo con el nombre tachado, en primer plano, y el lápiz rojo apretando
  drawing(z, g, o) {
    z.floor({ w: 14, d: 14, map: tex.wood(0x6b4a32), tile: 2 });
    box(g, 14, 4, 0.2, tex.solid(0x24202e), 0, 0, -3);
    box(g, 2.4, 0.08, 1.8, tex.solid(0xe6dcc0), 0, 0.5, 0);                          // hoja
    const d = mesh(new THREE.PlaneGeometry(2.1, 1.5), mat(tex.drawing()), 0, 0.6, 0); d.rotation.x = -Math.PI / 2; g.add(d);
    o.cross = box(g, 1.0, 0.012, 0.05, tex.solid(0xb02828), -0.45, 0.612, 0.72, { m: { unlit: true } });  // el tachón, trazo a trazo
    o.pencil = new THREE.Group(); const pb = box(o.pencil, 0.05, 0.05, 0.7, tex.solid(0xb02828), 0, 0, 0); box(o.pencil, 0.05, 0.05, 0.12, tex.solid(0x3a2a22), 0, 0, -0.38); g.add(o.pencil);
    o.actor.root.position.set(0, 0, -1.3); o.actor.root.rotation.y = Math.PI; o.actor.root.scale.setScalar(0.9); o.actor.setState('think');
    z.light(0.4, 2.2, 0.6, 0xffe0a0, 7, 1.9, 0.02);
    return { ambient: 0x201c2a, sun: 0x000000, fog: 0x07060d, fogNear: 6, fogFar: 14, cam(t) { return [Math.sin(t * 0.15) * 0.5, 3.4, 3.6, 0, 0.5, -0.2]; },
      tick(t) { const k = Math.min(1, (t % 6) / 2.4); o.cross.scale.x = Math.max(0.01, k); o.cross.position.x = -0.95 + 0.5 * k; o.pencil.position.set(-0.95 + k * 1.0, 0.7, 0.7); o.pencil.rotation.x = -0.9; }, };
  },
};

export class Diorama {
  constructor(game) { this.game = game; this.scene = new THREE.Scene(); this.camera = new THREE.PerspectiveCamera(52, 16 / 9, 0.1, 60); this.t = 0; }
  async init(key) {
    const g = this.game, zone = new Zone(g, { id: 'memory' }); this.zone = zone; const grp = zone.group; this.scene.add(grp);
    const [gl, tx] = await Promise.all([loadSkeletonGLB(), loadSkeletonTexture('base')]);
    const o = { actor: new SkeletonActor(gl, tx) }; this.scene.add(o.actor.root); this.actor = o.actor;
    const env = (SCENES[key] || SCENES.lamp)(zone, grp, o); this.env = env; this.lighting = env;
    this.scene.background = new THREE.Color(env.fog);
  }
  update(dt, time) {
    this.t += dt; this.actor.update(dt, 0); this.zone.update(dt, time); setLighting(this.env);
    this.env.tick?.(this.t);
    const c = this.env.cam(this.t); const r = this.game.renderer; if (r.iw) this.camera.setViewOffset(r.iw, r.ih, 0, Math.round(r.ih * 0.17), r.iw, r.ih);   // la escena ocupa el 66 % superior; el texto va en su propio panel
    this.camera.position.set(c[0], c[1], c[2]); this.camera.lookAt(c[3], c[4] - (this.env.off ?? 0.3), c[5]);   // el motivo queda en la mitad alta; el texto va abajo
  }
}
