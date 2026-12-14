// Colisiones 2D en el plano XZ: el jugador es un círculo; los obstáculos son cajas alineadas a ejes [x0,z0,x1,z1].
export function resolve(pos, r, boxes) {
  let hit = false;
  for (let it = 0; it < 3; it++) {
    for (const b of boxes) {
      if (b.off) continue;
      const cx = Math.max(b.x0, Math.min(pos.x, b.x1)), cz = Math.max(b.z0, Math.min(pos.z, b.z1));
      let dx = pos.x - cx, dz = pos.z - cz, d2 = dx * dx + dz * dz;
      if (d2 >= r * r) continue;
      hit = true;
      if (d2 < 1e-8) { // centro dentro de la caja: expulsar por el lado más cercano
        const l = pos.x - b.x0, rr = b.x1 - pos.x, t = pos.z - b.z0, bo = b.z1 - pos.z, m = Math.min(l, rr, t, bo);
        if (m === l) pos.x = b.x0 - r; else if (m === rr) pos.x = b.x1 + r; else if (m === t) pos.z = b.z0 - r; else pos.z = b.z1 + r;
      } else { const d = Math.sqrt(d2), k = (r - d) / d; pos.x += dx * k; pos.z += dz * k; }
    }
  }
  return hit;
}
