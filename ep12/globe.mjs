// 用 WebGL 把星球地圖貼到球上（含日夜、藍色霧霾光環、極冠染色、結霜），畫好後貼進 2D 畫布
import { D2R } from './model.mjs';
const FS = `#version 300 es
precision highp float; in vec2 p; out vec4 o;
uniform sampler2D tex; uniform mat3 inv; uniform vec3 sun, hazeA, hazeB; uniform float haze, thick, amb, red, frost, lod, gain, tint, px;
const float PI = 3.14159265;
void main(){
  float r = length(p); vec3 c = vec3(0.); float a = 0.;
  if (r < 1.) {
    vec3 n = vec3(p, sqrt(max(0., 1. - r * r))), q = inv * n;
    float lat = asin(clamp(q.y, -1., 1.)), lon = atan(q.x, q.z);
    vec3 t = textureLod(tex, vec2(fract(lon / (2. * PI) + 1.), .5 - lat / PI), lod).rgb;
    float g = dot(t, vec3(.333));
    float cap = smoothstep(.72, 1.25, lat + .12 * (g - .4) + .05 * sin(lon * 5.)) * red;
    t = mix(t, vec3(.47, .17, .12) * (.5 + g * 1.5), cap * .85);
    float fr = clamp(frost * 1.5 - .5 * (1. - g), 0., 1.);
    t = mix(t, vec3(.93, .96, 1.), fr * .85);
    float d = max(dot(n, sun), 0.), lit = amb + pow(d, .8) * 1.08;
    c = t * lit * gain;
    float limb = pow(1. - n.z, 3.);
    float hl = clamp(dot(n, sun) * .8 + .45, 0., 1.);
    c += mix(hazeB, hazeA, limb) * limb * haze * hl * .75;
    a = 1.;
    float e = smoothstep(1., 1. - px * 1.5, r); c *= e; a = e;
  }
  if (r > 1. - px * 1.5) {
    float h = (r - 1.) / thick; float edge = smoothstep(1. - px * 1.5, 1., r);
    float side = dot(normalize(p), sun.xy), back = clamp(-sun.z, 0., 1.);
    float ill = clamp(side * .9 + .35, 0., 1.) * (1. - back) + back * (.62 + .38 * side / max(length(sun.xy), .2) * min(1., length(sun.xy) * 4.));
    float band = 1. + .10 * sin(h * 26.) * exp(-h * 1.2);
    float g = exp(-max(h, 0.) * 2.6) * band * haze * ill * edge;
    vec3 hc = mix(hazeB, hazeA, exp(-max(h, 0.) * 3.4));
    g *= smoothstep(2.2, 1.5, h);
    c += hc * g * (1. - a); a = max(a, clamp(g, 0., 1.));
  }
  o = vec4(c, a);
}`;
const VS = `#version 300 es
in vec2 q; out vec2 p; uniform float ext; void main(){ p = q * ext; gl_Position = vec4(q, 0., 1.); }`;

const cv = document.createElement('canvas');
const gl = cv.getContext('webgl2', { premultipliedAlpha: true, alpha: true, preserveDrawingBuffer: true });
const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
const prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
gl.useProgram(prog);
const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, 'q'); gl.linkProgram(prog); gl.useProgram(prog); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
const U = n => gl.getUniformLocation(prog, n);
const L = Object.fromEntries(['inv', 'sun', 'hazeA', 'hazeB', 'haze', 'thick', 'amb', 'red', 'frost', 'lod', 'gain', 'ext', 'px'].map(n => [n, U(n)]));
const TEX = {};
export const IMG = {};
const loadImg = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('讀不到 ' + src)); i.src = src; });
export const ready = (async () => {
  for (const n of ['pluto', 'charon', 'triton', 'earth']) {
    const i = await loadImg(`tex/${n}.jpg`), t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    TEX[n] = t;
  }
  for (const n of ['PIA19964', 'PIA20362', 'PIA21590']) IMG[n] = await loadImg(`tex/${n}.jpg`);
})();

// 方向矩陣：先自轉（lon 轉到正面）→ 北極朝觀眾傾 tilt 度 → 畫面上轉 roll 度
function rot(lon, tilt, roll) {
  const a = -lon * D2R, b = tilt * D2R, c = roll * D2R, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cc = Math.cos(c), sc = Math.sin(c);
  const Y = [[ca, 0, sa], [0, 1, 0], [-sa, 0, ca]], X = [[1, 0, 0], [0, cb, -sb], [0, sb, cb]], Z = [[cc, -sc, 0], [sc, cc, 0], [0, 0, 1]];
  const mul = (A, B) => A.map(r => [0, 1, 2].map(j => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));
  return mul(Z, mul(X, Y));
}
const norm = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };
/** 畫一顆球。回傳 { at(緯,經,高度) → {x,y,z,lit} } 供粒子貼在球面上。 */
export function globe(g, o) {
  const { tex = 'pluto', x, y, R, lon = 180, tilt = 0, roll = 0, sun = [-.5, .3, .8], amb = .03, haze = 0, thick = .12, red = 0, frost = 0, gain = 1, alpha = 1, hazeA = [.80, .88, 1], hazeB = [.16, .32, .78] } = o;
  const s = norm(sun), m = rot(tex === 'earth' ? lon + 180 : lon, tilt, roll);   // 地球地圖的左緣是西經 180 度
  const at = (la, lo, h = 0) => {
    const f = la * D2R, l = lo * D2R, v = [Math.cos(f) * Math.sin(l), Math.sin(f), Math.cos(f) * Math.cos(l)];
    const w = m.map(r => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);
    return { x: x + w[0] * R * (1 + h), y: y - w[1] * R * (1 + h), z: w[2], lit: w[0] * s[0] + w[1] * s[1] + w[2] * s[2], rr: Math.hypot(w[0], w[1]) * (1 + h) };
  };
  if (alpha > 0 && R > .5) {
    const k = g.getTransform().a, ext = 1 + (haze > 0 ? thick * 2.2 : .02), px = Math.min(4096, Math.ceil(2 * R * ext * k));
    if (cv.width !== px) { cv.width = cv.height = px; }
    gl.viewport(0, 0, px, px); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindTexture(gl.TEXTURE_2D, TEX[tex]);
    gl.uniformMatrix3fv(L.inv, false, [m[0][0], m[0][1], m[0][2], m[1][0], m[1][1], m[1][2], m[2][0], m[2][1], m[2][2]]);   // 依欄傳入列＝轉置＝反矩陣
    gl.uniform3fv(L.sun, s); gl.uniform3fv(L.hazeA, hazeA); gl.uniform3fv(L.hazeB, hazeB);
    for (const [n, v] of Object.entries({ haze, thick, amb, red, frost, gain, ext, px: ext * 2 / px, lod: Math.max(0, Math.log2(4096 / (2 * Math.PI * R * k)) + .2) })) gl.uniform1f(L[n], v);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    g.save(); g.globalAlpha *= alpha; g.drawImage(cv, x - R * ext, y - R * ext, 2 * R * ext, 2 * R * ext); g.restore();
  }
  return { at };
}
