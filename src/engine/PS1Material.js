import * as THREE from 'three';
// Material PS1: iluminación por vértice (Gouraud), vertex snapping, mapeo de texturas afín (sin corrección de perspectiva),
// niebla lineal, texturas nearest y transparencia "screen-door" (dither) en lugar de blending.
export const MAXL = 6;
export const shared = {
  uRes: { value: new THREE.Vector2(320, 240) },
  uSnap: { value: 1 }, uAffine: { value: 1 },
  uAmbient: { value: new THREE.Color(0.3, 0.3, 0.35) },
  uSunDir: { value: new THREE.Vector3(0.3, 1, 0.4).normalize() },
  uSunCol: { value: new THREE.Color(0.2, 0.2, 0.2) },
  uFogCol: { value: new THREE.Color(0, 0, 0) }, uFogNear: { value: 8 }, uFogFar: { value: 40 },
  uLPos: { value: Array.from({ length: MAXL }, () => new THREE.Vector3(0, -999, 0)) },
  uLCol: { value: Array.from({ length: MAXL }, () => new THREE.Color(0, 0, 0)) },
  uLRange: { value: new Array(MAXL).fill(1) },
  uTime: { value: 0 },
};
const VERT = /* glsl */`
uniform vec2 uRes; uniform float uSnap; uniform float uUnlit;
uniform vec3 uAmbient, uSunDir, uSunCol; uniform vec3 uLPos[${MAXL}]; uniform vec3 uLCol[${MAXL}]; uniform float uLRange[${MAXL}];
varying vec2 vUv; varying vec3 vUvW; varying vec3 vLight; varying float vDepth;
void main(){
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vec3 wn = normalize(mat3(modelMatrix) * normal);
  vec3 lit = uAmbient + uSunCol * max(dot(wn, uSunDir), 0.0);
  for(int i=0;i<${MAXL};i++){
    vec3 d = uLPos[i] - wp.xyz; float L = length(d);
    float att = clamp(1.0 - L / uLRange[i], 0.0, 1.0); att *= att;
    lit += uLCol[i] * (max(dot(wn, d / max(L, 0.001)), 0.0) * 1.3 + 0.18) * att;
  }
  vLight = lit;
  vec4 mv = viewMatrix * wp; vDepth = -mv.z;
  vec4 p = projectionMatrix * mv;
  if(uSnap > 0.5){ vec2 g = uRes * 0.5; p.xy = floor(p.xy / p.w * g + 0.5) / g * p.w; }
  gl_Position = p;
  vUv = uv; vUvW = vec3(uv * p.w, p.w);
}`;
const FRAG = /* glsl */`
uniform sampler2D uMap; uniform float uHasMap, uAffine, uAlpha, uUnlit, uTime, uFogNear, uFogFar;
uniform vec3 uColor, uEmissive, uFogCol;
varying vec2 vUv; varying vec3 vUvW; varying vec3 vLight; varying float vDepth;
float bayer4(vec2 p){ ivec2 q = ivec2(mod(floor(p), 4.0)); int b = q.x ^ q.y; int i = ((q.y & 1) << 3) | ((b & 1) << 2) | (((q.y >> 1) & 1) << 1) | ((b >> 1) & 1); return (float(i) + 0.5) / 16.0; }
void main(){
  vec2 uv = mix(vUv, vUvW.xy / vUvW.z, uAffine);
  vec4 tex = uHasMap > 0.5 ? texture2D(uMap, uv) : vec4(1.0);
  if(tex.a < 0.5) discard;
  vec3 col = tex.rgb * uColor * mix(vLight, vec3(1.0), uUnlit) + uEmissive;
  col = mix(col, uFogCol, smoothstep(uFogNear, uFogFar, vDepth));
  if(uAlpha < 0.999 && bayer4(gl_FragCoord.xy) >= uAlpha) discard;
  gl_FragColor = vec4(col, 1.0);
}`;

export function ps1Material({ map = null, color = 0xffffff, emissive = 0x000000, alpha = 1, unlit = false, side = THREE.FrontSide, depthWrite = true } = {}) {
  const m = new THREE.ShaderMaterial({
    uniforms: { ...shared, uMap: { value: map }, uHasMap: { value: map ? 1 : 0 }, uColor: { value: new THREE.Color(color) },
      uEmissive: { value: new THREE.Color(emissive) }, uAlpha: { value: alpha }, uUnlit: { value: unlit ? 1 : 0 } },
    vertexShader: VERT, fragmentShader: FRAG, side, depthWrite,
  });
  return m;
}
export function setLighting(l) {
  shared.uAmbient.value.set(l.ambient ?? 0x303040);
  shared.uSunCol.value.set(l.sun ?? 0x000000);
  if (l.sunDir) shared.uSunDir.value.set(...l.sunDir).normalize();
  shared.uFogCol.value.set(l.fog ?? 0x000000); shared.uFogNear.value = l.fogNear ?? 8; shared.uFogFar.value = l.fogFar ?? 40;
}
// luces puntuales de la zona (máx. MAXL), actualizadas cada fotograma por Zone
export function setPointLights(lights, t) {
  for (let i = 0; i < MAXL; i++) {
    const L = lights[i];
    if (!L) { shared.uLPos.value[i].set(0, -999, 0); shared.uLCol.value[i].set(0, 0, 0); shared.uLRange.value[i] = 1; continue; }
    const fl = L.flicker ? 1 - L.flicker * (0.5 + 0.5 * Math.sin(t * 23 + i) * Math.sin(t * 7.3 + i * 2)) : 1;
    shared.uLPos.value[i].copy(L.pos); shared.uLCol.value[i].set(L.color).multiplyScalar((L.intensity ?? 1) * fl); shared.uLRange.value[i] = L.range ?? 6;
  }
}
