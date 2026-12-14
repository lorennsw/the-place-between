import * as THREE from 'three';
import { shared } from './PS1Material.js';

const POST_VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const POST_FRAG = /* glsl */`
uniform sampler2D tDiffuse; uniform vec2 uRes; uniform float uTime, uDither, uWarp, uGlitch, uFade;
varying vec2 vUv;
float bayer4(vec2 p){ ivec2 q = ivec2(mod(floor(p), 4.0)); int b = q.x ^ q.y; int i = ((q.y & 1) << 3) | ((b & 1) << 2) | (((q.y >> 1) & 1) << 1) | ((b >> 1) & 1); return (float(i) + 0.5) / 16.0; }
float hash(float n){ return fract(sin(n*91.345)*47453.5453); }
void main(){
  vec2 uv = vUv;
  uv.x += sin(uv.y * 38.0 + uTime * 2.2) * 0.004 * uWarp;
  uv.y += sin(uv.x * 22.0 + uTime * 1.7) * 0.003 * uWarp;
  if(uGlitch > 0.0){ float row = floor(uv.y * 24.0); float h = hash(row + floor(uTime * 12.0)); if(h > 1.0 - 0.35 * uGlitch) uv.x += (h - 0.8) * 0.2 * uGlitch; }
  vec3 c = texture2D(tDiffuse, uv).rgb;
  if(uGlitch > 0.0) c.r = texture2D(tDiffuse, uv + vec2(0.01 * uGlitch, 0.0)).r;
  vec2 px = vUv * uRes;
  float levels = 31.0;                                   // 5 bits por canal, como la PSX
  float d = (bayer4(px) - 0.5) * uDither;
  c = floor(c * levels + d + 0.5) / levels;
  vec2 q = vUv - 0.5; c *= 1.0 - dot(q, q) * 0.55;       // viñeta suave
  gl_FragColor = vec4(c * uFade, 1.0);
}`;

export class PS1Renderer {
  constructor(host) {
    this.host = host;
    this.gl = new THREE.WebGLRenderer({ antialias: false, alpha: false, powerPreference: 'high-performance' });
    this.gl.setClearColor(0x000000);
    this.canvas = this.gl.domElement; host.appendChild(this.canvas);
    this.rt = new THREE.WebGLRenderTarget(320, 240, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: true, generateMipmaps: false });
    this.post = new THREE.ShaderMaterial({
      uniforms: { tDiffuse: { value: this.rt.texture }, uRes: { value: new THREE.Vector2(320, 240) }, uTime: { value: 0 }, uDither: { value: 1 }, uWarp: { value: 0 }, uGlitch: { value: 0 }, uFade: { value: 1 } },
      vertexShader: POST_VERT, fragmentShader: POST_FRAG, depthTest: false, depthWrite: false,
    });
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.post); this.quad.frustumCulled = false;
    this.pscene = new THREE.Scene(); this.pscene.add(this.quad); this.pcam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.settings = { resolution: 300, scaling: 'fill', quality: 'auth' };
    this.baseWarp = 0; this._pulse = null; this.glitch = 0; this.fade = 1;
    addEventListener('resize', () => this.resize());
  }
  apply(s) {
    this.settings = { resolution: s.resolution, scaling: s.scaling, quality: s.quality };
    shared.uSnap.value = s.quality === 'clean' ? 0 : 1; shared.uAffine.value = s.quality === 'auth' ? 1 : 0;
    this.post.uniforms.uDither.value = s.quality === 'clean' ? 0 : 1;
    this.resize();
  }
  resize() {
    const W = this.host.clientWidth || innerWidth, H = this.host.clientHeight || innerHeight;
    let cw = W, ch = H;
    if (this.settings.scaling === '43') { if (W / H > 4 / 3) cw = Math.floor(H * 4 / 3); else ch = Math.floor(W * 3 / 4); }
    this.gl.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); this.gl.setSize(cw, ch, false);
    this.canvas.style.width = cw + 'px'; this.canvas.style.height = ch + 'px';
    const ih = this.settings.resolution, iw = Math.max(64, Math.round(ih * cw / ch));
    this.rt.setSize(iw, ih); this.iw = iw; this.ih = ih; this.aspect = cw / ch;
    shared.uRes.value.set(iw, ih); this.post.uniforms.uRes.value.set(iw, ih);
  }
  setWarp(v) { this.baseWarp = v; }
  pulse(amount, secs) { this._pulse = { a: amount, t: secs, d: secs }; }
  render(scene, camera, dt, time) {
    shared.uTime.value = time; this.post.uniforms.uTime.value = time;
    let w = this.baseWarp, gl = this.glitch;
    if (this._pulse) { this._pulse.t -= dt; const k = Math.max(0, this._pulse.t / this._pulse.d); w += this._pulse.a * k; gl = Math.max(gl, this._pulse.a * k); if (this._pulse.t <= 0) this._pulse = null; }
    this.post.uniforms.uWarp.value = w; this.post.uniforms.uGlitch.value = gl; this.post.uniforms.uFade.value = this.fade;
    camera.aspect = this.iw / this.ih; camera.updateProjectionMatrix();
    this.gl.setRenderTarget(this.rt); this.gl.render(scene, camera);
    this.gl.setRenderTarget(null); this.gl.render(this.pscene, this.pcam);
  }
}
