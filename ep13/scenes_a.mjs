// 場景 0～3：鉤子、兩艘船、太陽吹出的泡泡、像門一樣的邊界、被敲響的電漿
import * as M from './model.mjs';
import { globe } from './globe.mjs';
import { C, clamp, smooth, lerp, text, bg, hash, roundRect, star, glow, nightSky, appear, since, tri, arrow, dot, sunDisc, ease, voyager, ray, layer, win } from './kit.mjs';

// 發光的邊界：整面流動的電漿簾幕。heat 0＝藍、1＝火紅
function curtain(g, x, t, heat, a = 1, wide = 420) {
  layer(g, a, () => {
    const mix = (p, q) => p.map((v, i) => Math.round(lerp(v, q[i], heat))).join(',');
    const d = g.createLinearGradient(x - 60, 0, x + wide, 0); d.addColorStop(0, 'rgba(0,0,0,0)'); d.addColorStop(.16, `rgba(${mix([120, 190, 255], [255, 220, 130])},.95)`); d.addColorStop(.35, `rgba(${mix([60, 110, 230], [255, 110, 40])},.6)`); d.addColorStop(1, `rgba(${mix([40, 50, 140], [150, 20, 20])},.12)`);
    g.save(); g.beginPath(); g.moveTo(2000, -20); for (let y = -20; y <= 1100; y += 10) g.lineTo(x + 26 * Math.sin(y * .008 + t * .9) + 12 * Math.sin(y * .023 - t * 1.6), y); g.lineTo(2000, 1100); g.closePath(); g.clip(); g.fillStyle = d; g.fillRect(x - 60, 0, 3000, 1080);
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 46; i++) { const y = ((hash(i) * 1300 - t * (30 + 90 * hash(i + 7)) * (.4 + heat)) % 1300 + 1300) % 1300 - 110, X = x + 20 + hash(i + 40) * wide * .8, r = 60 + 120 * hash(i + 90); glow(g, X, y, r, `rgba(${mix([70, 130, 255], [255, 120, 30])},.35)`, .35 + .25 * Math.sin(t * 2 + i)); }
    g.restore();
    g.strokeStyle = `rgba(${mix([200, 230, 255], [255, 240, 190])},.95)`; g.lineWidth = 5; g.shadowColor = `rgba(${mix([90, 160, 255], [255, 130, 40])},1)`; g.shadowBlur = 40; g.beginPath(); for (let y = -20; y <= 1100; y += 10) g.lineTo(x + 26 * Math.sin(y * .008 + t * .9) + 12 * Math.sin(y * .023 - t * 1.6), y); g.stroke();
  });
}

// ===== 0. 鉤子 =====
export function hook(g, pl) {
  const t = pl.time, s3 = appear(pl, 3, 1), s4 = since(pl, 4), heat = smooth(clamp(s4 / 3)), s6 = since(pl, 6), s7 = appear(pl, 7, 1);
  nightSky(g, t, .8);
  const cross = smooth(clamp(s6 / 6)), wx = lerp(1330, 620, cross) - 30 * smooth(clamp(t / 30));
  curtain(g, wx, t, heat * (1 - .55 * s7), 1, 620);
  const vx = lerp(330, 780, smooth(clamp(t / 28))) + 250 * cross, vy = 560 + 12 * Math.sin(t * .8);
  voyager(g, vx, vy, 1.25, -.12 + .03 * Math.sin(t * .6));
  voyager(g, vx - 210 + 60 * cross, vy - 280, .72, .1 + .03 * Math.sin(t * .5), appear(pl, 2, 1.2));
  layer(g, s3 * (1 - appear(pl, 6, .6)), () => { for (let i = 0; i < 4; i++) { const u = ((t * .5 + i / 4) % 1); g.strokeStyle = `rgba(160,220,255,${.5 * (1 - u)})`; g.lineWidth = 3; g.beginPath(); g.arc(vx, vy - 40, 40 + 260 * u, -2.6, -1.9); g.stroke(); } });
  if (pl.show >= 4) { const v = Math.round(50000 * ease(clamp(s4 / 2.6)) / 100) * 100, a = 1 - appear(pl, 6, .6); text(g, `${v.toLocaleString()}`, 1510, 300, { size: 120, align: 'center', color: '#fff2d0', alpha: a }); text(g, '度（K）', 1510, 370, { size: 44, align: 'center', color: '#ffd9a0', alpha: a }); }
  if (pl.show >= 5) layer(g, win(pl, 5, 6, .8), () => { for (let i = 0; i < 9; i++) { const x = wx - 250 + i * 34, k = smooth(clamp(since(pl, 5) * 1.4 - i * .12)); g.fillStyle = 'rgba(255,190,110,.55)'; g.fillRect(x, 540 - 560 * k, 7, 1120 * k); } });
  if (s7 > 0) for (let i = 0; i < 26; i++) { const k = (hash(i) + t * (.22 + .2 * hash(i + 5))) % 1, y = hash(i + 30) * 900 + 40, x1 = wx + 20 + 26 * Math.sin(y * .008 + t * .9), x = lerp(2050, x1, Math.min(1, k * 1.35)), hit = k * 1.35 > 1; if (!hit) ray(g, x, y, -1, .12, 190, '#ff8ad0', s7); else glow(g, x1, y + 10, 70, 'rgba(255,140,210,.8)', s7 * (1 - (k * 1.35 - 1) / .35)); }
}

// ===== 1. 兩艘停不下來的船 =====
const PX = r => 64 * Math.pow(r, .62);           // 行星距離壓縮後的畫面半徑
const ORB = [.387, .723, 1, 1.524, 5.2, 9.54, 19.2, 30.1];
function path1(u) { const a = -.5 + 1.15 * smooth(clamp(u * 1.6)) + .06 * u, r = lerp(1, 60, Math.pow(u, 1.5)); return [Math.cos(a) * PX(r), -Math.sin(a) * PX(r)]; }
function path2(u) { const a = -.7 - 1.5 * smooth(clamp(u * 1.3)) + .25 * u, r = lerp(1, 55, Math.pow(u, 1.6)); return [Math.cos(a) * PX(r), -Math.sin(a) * PX(r)]; }
export function voyage(g, pl) {
  const t = pl.time, blind = appear(pl, 8, 1.1), look = win(pl, 5, 8, 1);
  nightSky(g, t, lerp(1, .25, smooth(clamp(t / 45))));
  if (look < 1 && blind < 1) layer(g, (1 - look) * (1 - blind), () => {
    const u = clamp(.02 + t / 34), z = lerp(1.75, .82, smooth(clamp(t / 24))), cx = 900, cy = 500; g.save(); g.translate(cx, cy); g.scale(z, z * .82);
    ORB.forEach((r, i) => { g.strokeStyle = 'rgba(150,175,230,.28)'; g.lineWidth = 2 / z; g.beginPath(); g.arc(0, 0, PX(r), 0, 7); g.stroke(); });
    sunDisc(g, 0, 0, 15, t);
    const pull = win(pl, 4, 5, .6);
    for (const [f, col, n] of [[path1, C.yellow, '一號'], [path2, C.teal, '二號']]) {
      g.strokeStyle = col; g.lineWidth = 4 / z; g.beginPath(); for (let i = 0; i <= 120; i++) { const p = f(u * i / 120); i ? g.lineTo(...p) : g.moveTo(...p); } g.stroke();
      const p = f(u), q = f(u - .01), an = Math.atan2(p[1] - q[1], p[0] - q[0]); dot(g, p[0], p[1], 7 / z, col, 1, t);
      if (pull > 0) { const L = Math.hypot(...p), k = .5 + .5 * Math.sin(t * 5); arrow(g, p[0], p[1], p[0] - p[0] / L * (46 + 10 * k) / z, p[1] - p[1] / L * (46 + 10 * k) / z, '#ff9a5a', 5 / z, pull); arrow(g, p[0], p[1], p[0] + Math.cos(an) * 170 / z, p[1] + Math.sin(an) * 170 / z, col, 8 / z, pull); }
      g.save(); g.scale(1, 1 / .82); text(g, n, p[0] + (n === '二號' ? -24 : 22) / z, p[1] * .82 - 18 / z, { size: 34 / z, color: col, align: n === '二號' ? 'right' : 'left' }); g.restore();
    }
    M.PLANETS.slice(0, 8).forEach(([n, r, col], i) => { const f = r === 5.2 ? path1 : r === 9.54 ? path2 : null, a = hash(i + 3) * 6.28 + t * .25 / Math.pow(r, 1.1), j = f ? null : 0; let x = Math.cos(a) * PX(r), y = Math.sin(a) * PX(r);
      if (f) { let b = 0, m = 1e9; for (let k = 0; k <= 200; k++) { const d = Math.abs(Math.hypot(...f(k / 200)) - PX(r)); if (d < m) { m = d; b = k / 200; } } [x, y] = f(b); x *= 1.03; y *= 1.03; const w = Math.max(0, 1 - Math.abs(u - b) * 22); glow(g, x, y, 90, 'rgba(255,255,220,.8)', w); }
      const R = [5, 7, 8, 6, 22, 18, 13, 13][i]; g.fillStyle = col; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); if (n === '土星') { g.strokeStyle = '#f0e0b8'; g.lineWidth = 4; g.beginPath(); g.ellipse(x, y, 32, 10, -.3, 0, 7); g.stroke(); }
      if (i >= 4 && i <= 5) text(g, n, x, y + R + 40, { size: 32, align: 'center', alpha: win(pl, 2, 5) }); });
    g.restore();
    text(g, `${Math.min(1990, Math.floor(1977 + t * .46))} 年`, 110, 140, { size: 60 });
  });
  if (look > 0) layer(g, look, () => {                                                         // 回頭拍：一道散射光裡的小藍點
    const v = since(pl, 5), z = smooth(clamp((since(pl, 6)) / 4)); g.fillStyle = '#07060a'; g.fillRect(0, 0, 1920, 1080); g.save(); g.translate(960, 500); g.rotate(-.12); g.translate(-960, -500);
    for (const [x, w, c] of [[560, 260, '120,90,50'], [960, 330, '190,150,80'], [1370, 240, '70,90,120']]) { const d = g.createLinearGradient(x - w, 0, x + w, 0); d.addColorStop(0, 'rgba(0,0,0,0)'); d.addColorStop(.5, `rgba(${c},.42)`); d.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = d; g.fillRect(x - w + 14 * Math.sin(t * .4 + x), -300, w * 2, 1700); } g.restore();
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(255,240,220,${.10 * hash(i + Math.floor(t * 12) * 31)})`; g.fillRect(hash(i + 1 + Math.floor(t * 12) * 7) * 1920, hash(i + 900 + Math.floor(t * 12) * 5) * 1080, 3, 3); }
    glow(g, 968, 470, 40 + 10 * Math.sin(t * 3), 'rgba(130,190,255,.9)', .9); star(g, 968, 470, 4.5, '#cfe4ff');
    const b = lerp(330, 62, z); if (pl.show < 7) g.globalAlpha *= 1; g.strokeStyle = C.yellow; g.lineWidth = 4; for (let q = 0; q < 4; q++) { g.save(); g.translate(968, 470); g.rotate(q * 1.571); g.beginPath(); g.moveTo(-b, -b + 46); g.lineTo(-b, -b); g.lineTo(-b + 46, -b); g.stroke(); g.restore(); }
    text(g, '地球', 968, 600, { size: 46, align: 'center', color: '#cfe4ff', alpha: appear(pl, 6, 1) }); text(g, '示意重繪', 1800, 860, { size: 26, align: 'right', color: C.mute });
    const f = 1 - clamp(v / .5); if (f > 0) { g.fillStyle = `rgba(255,255,255,${f})`; g.fillRect(0, 0, 1920, 1080); }
  });
  const shut = clamp(since(pl, 7) / 2.2), lid = pl.show >= 7 ? smooth(shut) * (1 - blind) : 0;            // 眼睛慢慢閉上
  if (lid > 0) { g.fillStyle = '#000'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(-20, s < 0 ? -20 : 1100); g.lineTo(-20, 540 + s * 560 * (1 - lid)); g.quadraticCurveTo(960, 540 + s * (560 * (1 - lid) * 1.9 - 20), 1940, 540 + s * 560 * (1 - lid)); g.lineTo(1940, s < 0 ? -20 : 1100); g.closePath(); g.fill(); } }
  if (blind > 0) layer(g, blind, () => {                                                       // 黑暗中靠感測：脈波掃到的地方才看得見粒子
    g.fillStyle = '#010206'; g.fillRect(0, 0, 1920, 1080); const x = 800, y = 520, feel = .4 + .6 * appear(pl, 9, 2);
    for (let i = 0; i < 420; i++) { const px = ((hash(i) * 2100 - t * (60 + 60 * hash(i + 3))) % 2100 + 2100) % 2100 - 60, py = hash(i + 600) * 1000, d = Math.hypot(px - x, py - y), w = ((t * 260 - d) % 620 + 620) % 620, v = Math.exp(-w / 130) * feel; star(g, px, py, 2.4, '#8fd8ff', v); }
    for (let k = 0; k < 3; k++) { const r = (t * 260 + k * 620) % 1860; g.strokeStyle = `rgba(110,200,255,${.4 * Math.max(0, 1 - r / 1200)})`; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); }
    voyager(g, x, y, 1.05, -.1, .5 + .15 * Math.sin(t * 2));
    const e = appear(pl, 10, 2); if (e > 0) layer(g, e, () => { g.strokeStyle = 'rgba(255,204,77,.8)'; g.shadowColor = '#ffcc4d'; g.shadowBlur = 40; g.lineWidth = 5; g.setLineDash([26, 22]); g.lineDashOffset = -t * 30; g.beginPath(); g.arc(-900, 540, 2420 + 12 * Math.sin(t), -.35, .35); g.stroke(); g.setLineDash([]); text(g, '？', 1655, 560, { size: 130, align: 'center', color: C.yellow }); });
  });
}

// ===== 2. 牆是太陽吹出來的 =====
// 太陽風：內側又快又稀，碰到終端震波後慢下來、變密，再順著邊界往尾部流走
const SUNX = 860, SUNY = 500, NOSE = 325;
const shape = a => { const b = a - Math.PI; return NOSE * M.edge(b); };
export function helio(g, t, { k = 1, stars = 1, ism = 1, wind = 1, n = 900, alpha = 1, rim = 1, planets = 0 } = {}) {
  const N = n; g.save(); g.globalAlpha *= alpha;
  if (rim > 0) { const p = new Path2D(); for (let i = 0; i <= 160; i++) { const a = i / 160 * 6.283, r = shape(a) * k * (1 + .004 * Math.sin(a * 5 + t)); const x = SUNX + Math.cos(a) * r, y = SUNY + Math.sin(a) * r; i ? p.lineTo(x, y) : p.moveTo(x, y); }
    const d = g.createRadialGradient(SUNX, SUNY, 20, SUNX, SUNY, 620 * k); d.addColorStop(0, 'rgba(255,180,80,.20)'); d.addColorStop(.5, 'rgba(60,90,200,.16)'); d.addColorStop(1, 'rgba(80,130,255,.30)'); g.globalAlpha = alpha * rim; g.fillStyle = d; g.fill(p); g.strokeStyle = '#a9d4ff'; g.shadowColor = '#5aa0ff'; g.shadowBlur = 34; g.lineWidth = 5; g.stroke(p); g.shadowBlur = 0; g.globalAlpha = alpha; }
  for (let i = 0; i < N * wind; i++) {                                                          // 太陽風
    const a = hash(i) * 6.283, R = rim > 0 ? shape(a) * k : 1300, u = (hash(i + 4000) + t * (.16 + .03 * hash(i + 8))) % 1; let r, b = 1, aa = a;
    if (rim > 0) { const s = u * 1.6; if (s < .62) r = R * .68 * s / .62; else { const v = (s - .62) / .98; r = R * (.68 + .27 * (1 - Math.exp(-v * 2.4))); aa = a + (Math.sin(a) >= 0 ? -1 : 1) * v * v * 1.15 * Math.abs(Math.sin(a) * .7 + .3); r = Math.min(r, shape(aa) * k * .965); b = 1.25; } b *= Math.min(1, (1 - u) * 6); } else { r = R * u; b = 1.1 - u * .8; }
    star(g, SUNX + Math.cos(aa) * r, SUNY + Math.sin(aa) * r, b > 1 ? 3 : 2.7, b > 1 ? '#ffb35e' : '#ffe6a0', clamp(.95 * b) * Math.min(1, u * 12));
  }
  if (ism > 0) for (let i = 0; i < 520; i++) {                                                  // 星際氣體從左邊流來、繞過泡泡
    const y0 = (hash(i + 70) - .5) * 1300, X = -900 + ((hash(i + 9000) + t * .035 * (1 + .3 * hash(i))) % 1) * 2100, A = NOSE * k * 1.12, rr = Math.hypot(X, y0) || 1; let y = y0; const inside = A * A / Math.max(A * A * .25, X * X + y0 * y0);
    y = y0 + Math.sign(y0 || 1) * A * .95 * Math.exp(-Math.abs(y0) / A) * smooth(clamp((X + A * 1.9) / (A * 1.7))); const px = SUNX + X, py = SUNY + y, a = Math.atan2(py - SUNY, px - SUNX); if (Math.hypot(px - SUNX, py - SUNY) < shape(a) * k * 1.03) continue; star(g, px, py, 3, '#8fb2ff', .75 * ism);
  }
  if (planets > 0) { const sc = NOSE * k / M.HP; M.PLANETS.slice(4).forEach(([, r, col], i) => { g.globalAlpha = alpha * planets; g.strokeStyle = 'rgba(220,230,255,.3)'; g.lineWidth = 1.5; g.beginPath(); g.arc(SUNX, SUNY, r * sc, 0, 7); g.stroke(); const a = i * 1.9 + t * .3 / (1 + i); star(g, SUNX + Math.cos(a) * r * sc, SUNY + Math.sin(a) * r * sc, 5, col); }); g.globalAlpha = alpha; }
  sunDisc(g, SUNX, SUNY, 11, t); g.restore();
}
export function bubble(g, pl) {
  const t = pl.time, sink = win(pl, 4, 7, .8), b = appear(pl, 7, 1);
  if (sink < 1 && pl.show < 7) layer(g, 1 - sink, () => {                                       // 太陽與太陽風
    nightSky(g, t, .5); const R = 190, x = 960, y = 500; for (let i = 0; i < 1300; i++) { const a = hash(i) * 6.283, u = (hash(i + 50) + t * (.10 + .10 * hash(i + 99))) % 1, r = R + u * 1000, s = appear(pl, 2, 1.5) * .9 + .1; ray(g, x + Math.cos(a) * r, y + Math.sin(a) * r, Math.cos(a), Math.sin(a), i % 3 ? 14 : 60, '#ffcf70', (1 - u) * s, 3.2); }
    glow(g, x, y, R * 2.1, 'rgba(255,170,60,.7)', 1); const d = g.createRadialGradient(x, y, 20, x, y, R); d.addColorStop(0, '#fffbe4'); d.addColorStop(.7, '#ffd56a'); d.addColorStop(1, '#ff9a34'); g.fillStyle = d; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill();
    g.save(); g.beginPath(); g.arc(x, y, R, 0, 7); g.clip(); for (let i = 0; i < 60; i++) glow(g, x + (hash(i) - .5) * 2 * R, y + (hash(i + 7) - .5) * 2 * R, 26 + 30 * hash(i + 2), i % 2 ? 'rgba(255,255,230,.5)' : 'rgba(240,110,30,.35)', .5 + .5 * Math.sin(t * 1.4 + i)); g.restore();
    if (pl.show >= 3) { const v = Math.round(100 * ease(clamp(since(pl, 3) / 1.6))); text(g, `時速超過 ${v} 萬公里`, 960, 850, { size: 60, align: 'center', color: C.yellow }); }
  });
  if (sink > 0) layer(g, sink, () => faucet(g, pl, t));
  if (b > 0) layer(g, b, () => {
    nightSky(g, t, .5); const meet = appear(pl, 9, 1.8), z = pl.show >= 10 ? 1 + .12 * smooth(clamp(since(pl, 10) / 5)) : 1;
    const breath = 1 + .025 * appear(pl, 11, 1) * Math.sin(t * 2.2); g.save(); g.translate(SUNX, SUNY); g.scale(z, z); g.translate(-SUNX, -SUNY);
    helio(g, t, { k: breath, rim: meet, ism: meet, planets: .25 + .75 * appear(pl, 10, 1) });
    const m = appear(pl, 12, .8); if (m > 0) { const x2 = SUNX - NOSE, y = SUNY, u = ease(clamp(since(pl, 12) / 2.6)); g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(SUNX, y); g.lineTo(lerp(SUNX, x2, u), y); g.stroke(); text(g, `${Math.round(120 * u)} 倍`, lerp(SUNX, x2, .5), y - 26, { size: 46, align: 'center', color: C.yellow, alpha: m }); }
    if (pl.show >= 13) { const u = smooth(clamp(since(pl, 13) / 5.5)), a = 3.75, r = lerp(8, shape(a) * .995, u); g.strokeStyle = C.yellow; g.lineWidth = 3; g.beginPath(); g.moveTo(SUNX, SUNY); g.lineTo(SUNX + Math.cos(a) * r, SUNY + Math.sin(a) * r); g.stroke(); voyager(g, SUNX + Math.cos(a) * r, SUNY + Math.sin(a) * r, .42, -.2); text(g, `第 ${Math.round(35 * u)} 年`, SUNX + Math.cos(a) * r - 20, SUNY + Math.sin(a) * r - 44, { size: 36, align: 'center', color: C.yellow }); }
    g.restore();
    if (pl.show === 7) text(g, '海王星', SUNX + 120, SUNY - 90, { size: 1, alpha: 0 });
    text(g, '太陽風', 1010, 300, { size: 38, align: 'center', color: '#ffc56e', alpha: win(pl, 9, 12) }); text(g, '星際氣體', 220, 190, { size: 38, align: 'center', color: '#9cbcff', alpha: win(pl, 9, 12) });
  });
}
function faucet(g, pl, t) {                      // 水龍頭沖在水槽底：中間薄而快，外圈突然變慢、堆高
  bg(g, '#233040', '#0c131c'); const x = 960, y = 640, E = .42, ring = appear(pl, 6, 1.4), R = 330 + 8 * Math.sin(t * 2);
  g.fillStyle = '#4c5d70'; g.beginPath(); g.ellipse(x, y + 10, 900, 900 * E, 0, 0, 7); g.fill(); const d = g.createRadialGradient(x, y / E, 60, x, y / E, 860); g.save(); g.scale(1, E); d.addColorStop(0, '#7f93a8'); d.addColorStop(1, '#3a4a5c'); g.fillStyle = d; g.beginPath(); g.arc(x, y / E, 870, 0, 7); g.fill(); g.restore();
  g.save(); g.beginPath(); g.ellipse(x, y, 870, 870 * E, 0, 0, 7); g.clip(); g.fillStyle = `rgba(70,140,215,${.55 * ring + .1})`; g.beginPath(); g.ellipse(x, y, 870, 870 * E, 0, 0, 6.2832); g.moveTo(x + R, y); g.ellipse(x, y, R, R * E, 0, 0, 6.2832); g.fill('evenodd');
  g.fillStyle = 'rgba(170,220,255,.28)'; g.beginPath(); g.ellipse(x, y, R, R * E, 0, 0, 7); g.fill();
  for (let i = 0; i < 560; i++) { const a = hash(i) * 6.283, u = (hash(i + 60) + t * .55) % 1, s = (hash(i + 60) + t * .07) % 1, fast = i % 5 < 3, r = fast ? 30 + u * (R - 30) : R + s * 540, l = fast ? 40 * (.4 + u) : 7; if (!fast && ring < .1) continue; g.strokeStyle = fast ? `rgba(235,248,255,${.65 * (1 - u * .4)})` : `rgba(190,225,255,${.5 * ring * (1 - s)})`; g.lineWidth = fast ? 2 : 5; g.beginPath(); g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r * E); g.lineTo(x + Math.cos(a) * (r + l), y + Math.sin(a) * (r + l) * E); g.stroke(); } g.restore();
  for (let q = 0; q < 3; q++) { g.strokeStyle = ['rgba(235,250,255,.95)', 'rgba(130,195,245,.8)', 'rgba(40,90,150,.6)'][q]; g.lineWidth = [10, 20, 12][q] * ring; g.beginPath(); for (let i = 0; i <= 120; i++) { const a = i / 120 * 6.283, r = R + q * 13 + 5 * Math.sin(a * 9 + t * 5); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * E - (14 - q * 12) * ring); } g.stroke(); }
  const w = 34 + 3 * Math.sin(t * 9), s = g.createLinearGradient(x - w, 0, x + w, 0); s.addColorStop(0, '#8fc6f2'); s.addColorStop(.4, '#f2fbff'); s.addColorStop(1, '#6ea9dd'); g.fillStyle = s; g.beginPath(); g.moveTo(x - 42, 170); g.lineTo(x + 42, 170); g.lineTo(x + w, y); g.lineTo(x - w, y); g.fill(); glow(g, x, y, 120, 'rgba(255,255,255,.8)', .8);
  g.fillStyle = '#b9c4d2'; roundRect(g, x - 70, 60, 140, 112, 18); g.fill(); g.fillStyle = '#dfe7f1'; roundRect(g, x - 260, 34, 330, 78, 30); g.fill();
  text(g, '又薄又快', x, y + 92, { size: 36, align: 'center', alpha: win(pl, 5, 6) }); text(g, '突然變慢，堆高', x + 560, y - 120, { size: 40, align: 'center', color: '#d6efff', alpha: appear(pl, 6, 1) });
}

// ===== 3a. 像門一樣的邊界 =====
// 五次穿越（示意曲線）：7/28 出、回、出、回、8/25 出。out(d)＝在外面的程度；d＝7/20 起的天數
const CROSS = [8, 13, 24.5, 31, 36];
const out = d => { let v = 0; CROSS.forEach((c, i) => { v += (i % 2 ? -1 : 1) * smooth(clamp((d - c + .7) / 1.4)); }); return v; };
export function door(g, pl) {
  const t = pl.time, KEY = [[0, 0], [1, 5.5], [2, 8.2], [4, 11], [5, 12.4], [6, 19], [7, 33], [8, 35], [9, 40], [10, 44]];
  let d = 5; { const T = n => pl.showT[n] ?? 1e9; let i = 0; while (i < KEY.length - 1 && T(KEY[i + 1][0]) <= t) i++; const a = KEY[i], b = KEY[Math.min(i + 1, KEY.length - 1)], ta = a[0] ? T(a[0]) : 0; d = lerp(a[1], b[1], clamp((t - ta) / [1.5, 4, 4, 3, 2.5, 7, 3, 3, 3, 1][i])); }
  const o = out(d), mag = win(pl, 10, 12, .8), inst = appear(pl, 12, .8), main = 1 - appear(pl, 10, .8);
  nightSky(g, t, .5);
  if (main > 0) layer(g, main, () => {
    const wx = lerp(1180, 700, o) + 10 * Math.sin(t * 2), sw = appear(pl, 6, .8) * (1 - appear(pl, 8, .8));
    g.save(); g.beginPath(); g.rect(0, 0, 1920, 520); g.clip(); curtain(g, wx, t, .05, .9, 560);
    for (let i = 0; i < 150; i++) { const x = ((hash(i) * 1900 + t * 120) % 1900), y = hash(i + 30) * 520; if (x < wx) star(g, x, y, 3, '#ffb35e', .8); } for (let i = 0; i < 46; i++) { const k = (hash(i + 77) + t * .35) % 1, x = 2000 - k * 2100, y = hash(i + 88) * 560; if (x > wx - 40 || i % 5 === 0) ray(g, x, y, -1, .1, 130, '#ff8ad0', .9, 3); }
    voyager(g, 940, 290, 1.0, -.1 + .02 * Math.sin(t)); g.restore();
    const c = { x: 250, y: 560, w: 1440, h: 270 }, X = v => c.x + v / 45 * c.w, In = v => c.y + c.h * (.10 + .80 * out(v)) + 5 * Math.sin(v * 9), Ex = v => c.y + c.h * (.82 - .66 * out(v)) + 4 * Math.sin(v * 11 + 1);
    g.fillStyle = 'rgba(8,14,30,.85)'; g.fillRect(0, 520, 1920, 560); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(c.x, c.y); g.lineTo(c.x, c.y + c.h + 10); g.lineTo(c.x + c.w, c.y + c.h + 10); g.stroke();
    for (const [f, col] of [[In, '#ffb35e'], [Ex, '#ff8ad0']]) { g.strokeStyle = col; g.lineWidth = 7; g.lineJoin = 'round'; g.beginPath(); for (let v = 0; v <= d; v += .1) g.lineTo(X(v), f(v)); g.stroke(); dot(g, X(d), f(d), 9, col, 1, t); }
    text(g, '裡面的粒子', 230, In(0) + 12, { size: 32, align: 'right', color: '#ffb35e' }); text(g, '宇宙射線', 230, Ex(0) + 12, { size: 32, align: 'right', color: '#ff8ad0', alpha: appear(pl, 3, .6) });
    CROSS.forEach((v, i) => { const k = clamp((d - v) * 1.5); if (k <= 0) return; g.strokeStyle = `rgba(255,255,255,${.35 * k})`; g.lineWidth = 2; g.setLineDash([8, 10]); g.beginPath(); g.moveTo(X(v), c.y - 10); g.lineTo(X(v), c.y + c.h); g.stroke(); g.setLineDash([]); text(g, `${i + 1}`, X(v), c.y + c.h + 54, { size: 40, align: 'center', color: C.yellow, alpha: k * appear(pl, 7, .6) }); });
    text(g, '7 月 28 日', X(8), 545, { size: 30, align: 'center', alpha: appear(pl, 1) }); text(g, '8 月 25 日', X(36), 545, { size: 30, align: 'center', alpha: appear(pl, 8) }); text(g, '示意曲線', 1690, c.y + c.h + 52, { size: 26, align: 'right', color: C.mute });
    text(g, o > .5 ? '外面' : '裡面', 940, 92, { size: 54, align: 'center', color: o > .5 ? '#ff9ad8' : '#ffc37a' });
  });
  if (mag > 0) layer(g, mag, () => {                                                            // 磁場方向：預期會轉 vs 實際沒轉
    [[560, '原本以為', 1], [1360, '實際量到', 0]].forEach(([x, n, turn], q) => { const a = q ? appear(pl, 11, .6) : 1, an = -.15 + turn * 1.25 * smooth(clamp((since(pl, 10) - 1) / 2)) + .03 * Math.sin(t * 3 + q); layer(g, a, () => { const P = 330;
      for (let i = 0; i < 9; i++) { g.save(); g.beginPath(); g.arc(x, 470, P, 0, 7); g.clip(); g.translate(x, 470); g.rotate(an); g.strokeStyle = q ? 'rgba(125,240,220,.55)' : 'rgba(255,204,77,.5)'; g.lineWidth = 5; g.setLineDash([60, 30]); g.lineDashOffset = -t * 60; g.beginPath(); g.moveTo(-420, (i - 4) * 76); g.lineTo(420, (i - 4) * 76); g.stroke(); g.restore(); }
      g.strokeStyle = '#5f6f95'; g.lineWidth = 8; g.beginPath(); g.arc(x, 470, P, 0, 7); g.stroke(); arrow(g, x - Math.cos(an) * 180, 470 - Math.sin(an) * 180, x + Math.cos(an) * 210, 470 + Math.sin(an) * 210, q ? C.teal : C.yellow, 18); text(g, n, x, 878, { size: 46, align: 'center', color: q ? C.teal : C.yellow }); }); });
    text(g, '磁場方向', 960, 110, { size: 44, align: 'center', color: C.mute });
  });
  if (inst > 0) layer(g, inst, () => {                                                          // 量濃度：儀器壞了
    const br = appear(pl, 13, .5), dead = smooth(clamp((since(pl, 13) - 3.6) / .6)); [[400, 14, '裡面'], [1520, 190, '外面']].forEach(([x, n, s], q) => { g.save(); g.beginPath(); g.arc(x, 440, 250, 0, 7); g.clip(); g.fillStyle = q ? '#101c40' : '#2a1a10'; g.fillRect(x - 250, 190, 500, 500); for (let i = 0; i < n; i++) star(g, x - 250 + ((hash(i + q * 400) * 500 + t * 60 * (1 + hash(i))) % 500), 190 + ((hash(i + 900) * 500 + t * 34 * (hash(i + 5) - .5)) % 500 + 500) % 500, 5, q ? '#8fb6ff' : '#ffb35e', .95); g.restore(); g.strokeStyle = q ? '#8fb6ff' : '#ffb35e'; g.lineWidth = 6; g.beginPath(); g.arc(x, 440, 250, 0, 7); g.stroke(); text(g, s, x, 770, { size: 46, align: 'center' }); });
    voyager(g, 960, 420, 1.35, -.1); const bx = 960, by = 660; g.fillStyle = '#1b2438'; roundRect(g, bx - 170, by, 340, 170, 22); g.fill(); g.strokeStyle = dead ? C.red : C.teal; g.lineWidth = 5; g.stroke(); g.save(); g.beginPath(); g.rect(bx - 150, by + 16, 300, 138); g.clip(); g.strokeStyle = dead ? C.red : C.teal; g.lineWidth = 5; g.beginPath(); for (let i = 0; i <= 150; i++) { const x = i * 2, A = dead ? 2 * Math.sin(i + t * 20) * (hash(i + Math.floor(t * 9)) > .93 ? 8 : .5) : 34 * Math.sin(i * .13 + t * 6); g.lineTo(bx - 150 + x, by + 85 + A); } g.stroke(); g.restore();
    text(g, dead ? '1980 年　故障' : '電漿儀器', bx, by - 24, { size: 38, align: 'center', color: dead ? C.red : C.teal, alpha: br });
  });
}

// ===== 3b. 被太陽敲響 =====
export function ring(g, pl) {
  const t = pl.time, s5 = appear(pl, 5, .9), s7 = appear(pl, 7, .9), s9 = appear(pl, 9, 1);
  nightSky(g, t, .6);
  if (s5 < 1) layer(g, 1 - s5, () => {                                                          // 爆發與震波：13 個月的旅程
    const go = since(pl, 3), T = pl.showT[4] ? pl.showT[4] - pl.showT[3] + 1.6 : 5.3, u = clamp(go / T), x0 = 210, x1 = 1580, y = 520; const fl = appear(pl, 2, .5);
    sunDisc(g, x0, y, 60 * (1 + .06 * Math.sin(t * 8) * fl), t); for (let i = 0; i < 60 * fl; i++) { const a = (hash(i) - .5) * 1.5, k = (since(pl, 2) * (.3 + .3 * hash(i + 8)) + hash(i + 70) * .3) % 1, r = 50 + 420 * k; glow(g, x0 + Math.cos(a) * r, y + Math.sin(a) * r, 46 + 50 * k, 'rgba(255,130,40,.75)', (1 - k) * 1.2 * (1 - appear(pl, 4, 1))); }
    for (let i = 0; i < 380; i++) star(g, x0 + (hash(i) * 1750 + t * 40) % 1750, hash(i + 40) * 1000, 2, '#ffd58a', .45);
    if (pl.show >= 3) { const r = lerp(60, x1 - x0, u); for (let q = 0; q < 5; q++) { g.strokeStyle = `rgba(255,${190 - q * 25},${110 - q * 15},${.9 - q * .17})`; g.lineWidth = 12 - q * 2; g.beginPath(); g.arc(x0, y, Math.max(1, r - q * 24), -.62, .62); g.stroke(); } text(g, `第 ${Math.round(13 * u)} 個月`, 960, 190, { size: 70, align: 'center', color: C.yellow }); }
    const hit = clamp((go - T) / .5); g.strokeStyle = 'rgba(150,200,255,.8)'; g.lineWidth = 4; g.setLineDash([18, 16]); g.beginPath(); g.arc(x0, y, 1290, -.5, .5); g.stroke(); g.setLineDash([]); voyager(g, x1, y + 10, 1, -.1 + .12 * hit * Math.sin(t * 16) * Math.exp(-(go - T))); text(g, '邊界', 1500, 190, { size: 34, align: 'center', color: '#a9cfff', alpha: appear(pl, 3) });
    text(g, '2012 年 3 月', x0 + 60, 860, { size: 44, align: 'center', color: '#ffc98a', alpha: appear(pl, 2) });
  });
  if (s5 > 0 && s7 < 1) layer(g, s5 * (1 - s7), () => {                                         // 電漿像弦一樣振動
    const A = appear(pl, 6, .4) * 1, w = since(pl, 5); for (let j = 0; j < 13; j++) { const y = 150 + j * 58, amp = (8 + 54 * A * Math.exp(-since(pl, 6) * .12)) * Math.sin(Math.PI * (j + 1) / 14); g.strokeStyle = `rgba(130,185,255,${.22 + .25 * A})`; g.lineWidth = 2; g.beginPath(); for (let x = 0; x <= 1920; x += 16) g.lineTo(x, y + amp * Math.sin(x * .012) * Math.sin(t * 13)); g.stroke(); for (let i = 0; i < 34; i++) { const x = (i + (j % 2) * .5) * 58; star(g, x + amp * .5 * Math.sin(x * .02 + t * 13), y + amp * Math.sin(x * .012) * Math.sin(t * 13), 4.4, '#a9cdff', .9); } }
    voyager(g, 960, 520, 1.5, -.1 + .015 * A * Math.sin(t * 26)); const f = 1 - clamp(w / 1.2); for (let q = 0; q < 3; q++) { g.strokeStyle = `rgba(255,180,90,${f})`; g.lineWidth = 14; g.beginPath(); g.arc(-700, 520, 700 + (1 - f) * 2100 - q * 50, -.6, .6); g.stroke(); } text(g, '2013 年 4 月 9 日', 960, 110, { size: 50, align: 'center', color: C.yellow });
  });
  if (s7 > 0 && s9 < 1) layer(g, s7 * (1 - s9), () => {                                         // 濃度與音高
    [[520, .002, '裡面', 9, '#ffb35e', 1], [1400, .08, '外面', 230, '#8fb6ff', 2]].forEach(([x, n, s, N, col, q]) => { const a = q === 1 ? 1 : lerp(.25, 1, appear(pl, 8, .8)), f = M.plasmaKHz(n); layer(g, a, () => { g.save(); roundRect(g, x - 285, 130, 570, 390, 30); g.clip(); g.fillStyle = q === 1 ? '#22160c' : '#0c1738'; g.fillRect(x - 285, 130, 570, 390); for (let i = 0; i < N; i++) star(g, x - 275 + hash(i + q * 99) * 550 + 12 * Math.sin(t * f * 5 + i), 140 + ((hash(i + 500 * q) * 370 + t * 10) % 370), 5.5, col, .95); g.restore(); g.strokeStyle = col; g.lineWidth = 5; roundRect(g, x - 285, 130, 570, 390, 30); g.stroke();
      g.lineWidth = 7; g.beginPath(); for (let i = -280; i <= 280; i += 2) g.lineTo(x + i, 650 + 62 * Math.sin(i * .02 * f * 2.4 - t * 6)); g.stroke(); text(g, s, x, 205, { size: 46, align: 'center', color: col }); text(g, q === 1 ? '稀薄・低音' : '濃・高音', x, 800, { size: 44, align: 'center', color: col }); }); });
    const k = appear(pl, 8, .4); if (k > 0) text(g, `${Math.round(40 * ease(clamp((since(pl, 8) - .8) / 1.8)))} 倍`, 960, 330, { size: 92, align: 'center', color: C.yellow, alpha: k }); text(g, '以上', 960, 395, { size: 44, align: 'center', color: C.yellow, alpha: k });
  });
  if (s9 > 0) layer(g, s9, () => { const z = smooth(clamp(since(pl, 9) / 12)), cx = -420 - 220 * z; const d = g.createRadialGradient(cx, 520, 500, cx, 520, 1250); d.addColorStop(0, 'rgba(255,170,80,.22)'); d.addColorStop(1, 'rgba(90,140,255,.28)'); g.fillStyle = d; g.beginPath(); g.arc(cx, 520, 1250, 0, 7); g.fill(); g.strokeStyle = '#a9d4ff'; g.shadowColor = '#5aa0ff'; g.shadowBlur = 40; g.lineWidth = 6; g.beginPath(); g.arc(cx, 520, 1250, 0, 7); g.stroke(); g.shadowBlur = 0;
    for (let i = 0; i < 240; i++) star(g, 880 + ((hash(i) * 1150 - t * 30) % 1150 + 1150) % 1150, hash(i + 70) * 1080, 2.4, '#8fb6ff', .6); const x = 1120 + 190 * z; voyager(g, x, 500, 1.2, -.1); g.strokeStyle = C.teal; g.globalAlpha *= appear(pl, 10, .8); g.lineWidth = 5; g.beginPath(); for (let i = 0; i <= 620; i += 4) g.lineTo(x + 160 + i, 520 + 46 * Math.sin(i * .05 - t * 9) * Math.exp(-Math.pow((i - (since(pl, 10) * 190) % 620) / 120, 2)) * appear(pl, 10)); g.stroke(); g.globalAlpha = s9; text(g, '星際空間', 1440, 250, { size: 64, align: 'center', color: '#cfe0ff' }); });
}
export { curtain, shape, SUNX, SUNY, NOSE };
