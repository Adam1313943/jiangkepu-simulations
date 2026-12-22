// 第 14 集共用的小零件：火星與地球、玻璃穹頂、小人、水杯、儀表、計數器、星艦
import { globe } from './globe.mjs';
import { C, clamp, smooth, lerp, text, hash, roundRect, glow, layer, ease } from './kit.mjs';

export const RED = '#e8744a', SAND = '#c9744a', DUST = '#f0b48a';
export const mars = (g, x, y, R, t, o = {}) => globe(g, { tex: 'mars', x, y, R, lon: 40 + t * 3, tilt: 12, sun: [-.6, .3, .75], amb: .05, haze: .35, thick: .05, hazeA: [1, .78, .6], hazeB: [.75, .35, .22], ...o });
export const earth = (g, x, y, R, t, o = {}) => globe(g, { tex: 'earth', x, y, R, lon: 120 + t * 4, tilt: 18, sun: [-.6, .3, .75], amb: .04, haze: 1, thick: .06, ...o });

// 火星地表：天色、遠山、近處的沙丘（dusk 0～1 讓天色變暗）
export function marsGround(g, t, { horizon = 700, dusk = 0, a = 1 } = {}) {
  layer(g, a, () => {
    const s = g.createLinearGradient(0, 0, 0, horizon); s.addColorStop(0, `rgb(${lerp(196, 40, dusk)},${lerp(146, 30, dusk)},${lerp(112, 40, dusk)})`); s.addColorStop(1, `rgb(${lerp(236, 120, dusk)},${lerp(190, 90, dusk)},${lerp(150, 90, dusk)})`);
    g.fillStyle = s; g.fillRect(0, 0, 1920, horizon + 4);
    for (const [k, col, amp, base] of [[.0016, '#b8735a', 70, horizon - 40], [.003, '#a35a3f', 40, horizon + 10]]) {
      g.fillStyle = col; g.beginPath(); g.moveTo(0, 1080); for (let x = 0; x <= 1920; x += 16) g.lineTo(x, base - amp * (Math.sin(x * k + 1.3) * .6 + Math.sin(x * k * 2.7 + .4) * .4)); g.lineTo(1920, 1080); g.fill();
    }
    const d = g.createLinearGradient(0, horizon, 0, 1080); d.addColorStop(0, '#9a5236'); d.addColorStop(1, '#5a2c1d'); g.fillStyle = d; g.beginPath(); g.moveTo(0, 1080);
    for (let x = 0; x <= 1920; x += 16) g.lineTo(x, horizon + 40 + 20 * Math.sin(x * .004 + 2)); g.lineTo(1920, 1080); g.fill();
    for (let i = 0; i < 70; i++) { const x = hash(i) * 1920, y = horizon + 60 + hash(i + 9) * (1080 - horizon - 60), r = 3 + 14 * hash(i + 3) * (y - horizon) / 400; g.fillStyle = `rgba(${60 + 40 * hash(i + 5)},${28 + 20 * hash(i + 6)},20,.7)`; g.beginPath(); g.ellipse(x, y, r * 1.6, r, 0, 0, 7); g.fill(); }
    for (let i = 0; i < 40; i++) { const k = (hash(i + 70) + t * (.02 + .03 * hash(i + 71))) % 1; glow(g, k * 2100 - 90, horizon - 60 + 200 * hash(i + 72), 50, 'rgba(240,190,150,.10)', 1); }
  });
}

// 小人（站姿）。col 衣服顏色；s 縮放；bob 走路晃動
export function person(g, x, y, s = 1, col = '#e9eef8', a = 1, bob = 0) {
  if (a <= 0) return; g.save(); g.globalAlpha *= a; g.translate(x, y - Math.abs(Math.sin(bob)) * 4 * s); g.scale(s, s); g.fillStyle = col;
  g.beginPath(); g.arc(0, -78, 13, 0, 7); g.fill(); roundRect(g, -14, -62, 28, 40, 10); g.fill();
  g.lineCap = 'round'; g.strokeStyle = col; g.lineWidth = 9; const l = Math.sin(bob) * 8;
  g.beginPath(); g.moveTo(-7, -24); g.lineTo(-7 - l, 0); g.moveTo(7, -24); g.lineTo(7 + l, 0); g.moveTo(-13, -56); g.lineTo(-18 + l, -30); g.moveTo(13, -56); g.lineTo(18 - l, -30); g.stroke(); g.restore();
}

// 玻璃穹頂（半圓）。fill 內部顏色；inner(g) 畫內容（已裁切在穹頂內）
export function dome(g, x, y, r, { a = 1, glass = 'rgba(170,220,255,.20)', rim = 'rgba(200,235,255,.8)', inner = null, ribs = 7 } = {}) {
  layer(g, a, () => {
    g.save(); g.beginPath(); g.arc(x, y, r, Math.PI, 0); g.closePath(); g.clip(); if (inner) inner(g); g.fillStyle = glass; g.fillRect(x - r, y - r, 2 * r, r);
    const sh = g.createLinearGradient(x - r, y - r, x + r, y); sh.addColorStop(0, 'rgba(255,255,255,.25)'); sh.addColorStop(.4, 'rgba(255,255,255,0)'); g.fillStyle = sh; g.fillRect(x - r, y - r, 2 * r, r); g.restore();
    g.strokeStyle = rim; g.lineWidth = 4; g.beginPath(); g.arc(x, y, r, Math.PI, 0); g.stroke();
    g.lineWidth = 1.5; g.strokeStyle = 'rgba(200,235,255,.35)'; for (let i = 1; i < ribs; i++) { const k = i / ribs; g.beginPath(); g.ellipse(x, y, r * Math.abs(Math.cos(k * Math.PI)), r, 0, Math.PI, 0); g.stroke(); }
    for (let j = 1; j < 4; j++) { const h = r * j / 4; g.beginPath(); g.moveTo(x - Math.sqrt(r * r - h * h), y - h); g.lineTo(x + Math.sqrt(r * r - h * h), y - h); g.stroke(); }
    g.fillStyle = '#5a6476'; g.fillRect(x - r - 10, y - 4, 2 * r + 20, 14);
  });
}

// 一杯水：溫度 temp（決定水色），boil 0～1 冒泡程度，ice 0～1 結凍
export function cup(g, x, y, s, t, { boil = 0, label = '', a = 1, level = 1 } = {}) {
  layer(g, a, () => {
    g.save(); g.translate(x, y); g.scale(s, s);
    const W1 = 130, W2 = 104, H = 190, top = -H, lv = top + 30 + (1 - level) * 120;
    g.save(); g.beginPath(); g.moveTo(-W1 / 2 + 6, top); g.lineTo(-W2 / 2 + 6, -6); g.lineTo(W2 / 2 - 6, -6); g.lineTo(W1 / 2 - 6, top); g.closePath(); g.clip();
    const w = g.createLinearGradient(0, lv, 0, 0); w.addColorStop(0, 'rgba(120,200,255,.85)'); w.addColorStop(1, 'rgba(40,110,210,.9)'); g.fillStyle = w;
    g.beginPath(); g.moveTo(-80, 0); for (let i = -80; i <= 80; i += 4) g.lineTo(i, lv + Math.sin(i * .12 + t * (4 + 18 * boil)) * (1.5 + 7 * boil)); g.lineTo(80, 0); g.fill();
    for (let i = 0; i < Math.round(40 * boil); i++) { const k = (hash(i) + t * (.6 + 1.4 * hash(i + 1))) % 1, bx = (hash(i + 2) - .5) * 90, by = lerp(-12, lv, k), r = 3 + 9 * hash(i + 3) * k; g.strokeStyle = 'rgba(235,248,255,.9)'; g.lineWidth = 2.5; g.beginPath(); g.arc(bx, by, r, 0, 7); g.stroke(); }
    g.restore();
    g.strokeStyle = 'rgba(230,240,255,.9)'; g.lineWidth = 5; g.beginPath(); g.moveTo(-W1 / 2, top); g.lineTo(-W2 / 2, 0); g.lineTo(W2 / 2, 0); g.lineTo(W1 / 2, top); g.stroke();
    if (boil > .05) for (let i = 0; i < 10; i++) { const k = (hash(i + 20) + t * .5) % 1; glow(g, (hash(i + 21) - .5) * 100 + Math.sin(t * 2 + i) * 20 * k, top - 20 - 160 * k, 30 + 30 * k, 'rgba(240,248,255,.35)', boil * (1 - k)); }
    g.restore(); if (label) text(g, label, x, y + 60 * s, { size: 40 * s, align: 'center', color: '#dfe9ff' });
  });
}

// 直式氣壓計：值 v（毫巴），以對數刻度畫；marks [[值, 名稱, 顏色]]
export function gauge(g, x, y, h, v, marks, { a = 1, lo = 3, hi = 1200, title = '氣壓（毫巴）' } = {}) {
  layer(g, a, () => {
    const Y = p => y + h - (Math.log(p) - Math.log(lo)) / (Math.log(hi) - Math.log(lo)) * h;
    g.fillStyle = 'rgba(15,22,40,.85)'; roundRect(g, x - 40, y - 20, 80, h + 40, 40); g.fill(); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 3; g.stroke();
    const yv = Y(Math.max(lo, v)), d = g.createLinearGradient(0, y, 0, y + h); d.addColorStop(0, '#7fd3ff'); d.addColorStop(1, '#2f6bd8'); g.fillStyle = d; roundRect(g, x - 22, yv, 44, y + h - yv + 10, 22); g.fill();
    for (const [p, n, col] of marks) { const yy = Y(p); g.strokeStyle = col; g.lineWidth = 4; g.setLineDash([12, 8]); g.beginPath(); g.moveTo(x - 60, yy); g.lineTo(x + 380, yy); g.stroke(); g.setLineDash([]); text(g, n, x + 70, yy - 12, { size: 34, color: col }); }
    text(g, title, x, y - 50, { size: 32, align: 'center', color: C.mute });
    text(g, v >= 100 ? Math.round(v).toLocaleString() : v.toFixed(v < 10 ? 1 : 0), x - 70, yv + 14, { size: 48, align: 'right', color: '#fff' });
  });
}

// 數字跑表
export const count = (v, d = 0) => v.toLocaleString('zh-TW', { minimumFractionDigits: d, maximumFractionDigits: d });

// 星艦（直立，底部在 x,y）；flame 0～1
export function starship(g, x, y, s = 1, flame = 0, t = 0, a = 1, ang = 0) {
  layer(g, a, () => {
    g.save(); g.translate(x, y); g.rotate(ang); g.scale(s, s);
    if (flame > 0) { for (let i = 0; i < 3; i++) glow(g, (i - 1) * 14, 40 + 80 * flame, 70 + 140 * flame * (1 + .1 * Math.sin(t * 40 + i)), 'rgba(255,190,90,.75)', flame); glow(g, 0, 30, 60, 'rgba(255,255,230,.95)', flame); }
    const d = g.createLinearGradient(-40, 0, 40, 0); d.addColorStop(0, '#7d8794'); d.addColorStop(.45, '#e9eef4'); d.addColorStop(1, '#8b95a3'); g.fillStyle = d;
    g.beginPath(); g.moveTo(-36, 0); g.lineTo(-36, -330); g.quadraticCurveTo(-36, -420, 0, -440); g.quadraticCurveTo(36, -420, 36, -330); g.lineTo(36, 0); g.closePath(); g.fill();
    g.fillStyle = '#525c69'; g.beginPath(); g.moveTo(-36, -40); g.lineTo(-62, 0); g.lineTo(-36, 0); g.fill(); g.beginPath(); g.moveTo(36, -40); g.lineTo(62, 0); g.lineTo(36, 0); g.fill();
    g.beginPath(); g.moveTo(-36, -330); g.lineTo(-54, -300); g.lineTo(-36, -280); g.fill(); g.beginPath(); g.moveTo(36, -330); g.lineTo(54, -300); g.lineTo(36, -280); g.fill();
    g.strokeStyle = 'rgba(60,70,85,.5)'; g.lineWidth = 2; for (let k = 1; k < 8; k++) { g.beginPath(); g.moveTo(-36, -k * 40); g.lineTo(36, -k * 40); g.stroke(); }
    g.restore();
  });
}

// 進度條＋標籤
export function bar(g, x, y, w, h, u, col, label, val, a = 1) {
  layer(g, a, () => { g.fillStyle = 'rgba(255,255,255,.08)'; roundRect(g, x, y, w, h, h / 2); g.fill(); g.fillStyle = col; roundRect(g, x, y, Math.max(h, w * clamp(u)), h, h / 2); g.fill();
    if (label) text(g, label, x, y - 16, { size: 34, color: '#dfe9ff' }); if (val) text(g, val, x + w, y - 16, { size: 34, align: 'right', color: col }); });
}

// 大字卡（關卡標題）
export function title(g, n, s, a, t) {
  layer(g, a, () => { g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, 380, 1920, 300); text(g, n, 960, 500, { size: 64, align: 'center', color: C.yellow }); text(g, s, 960, 610, { size: 110, align: 'center', color: '#fff' }); });
}

// 小狗（側面剪影）
export function dog(g, x, y, s = 1, a = 1, t = 0) {
  layer(g, a, () => { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = '#f3d6a8';
    roundRect(g, -60, -70, 110, 46, 23); g.fill(); g.beginPath(); g.arc(62, -82, 26, 0, 7); g.fill(); g.beginPath(); g.ellipse(84, -74, 16, 10, 0, 0, 7); g.fill();
    g.fillStyle = '#c99c66'; g.beginPath(); g.ellipse(52, -100, 9, 18, -.4, 0, 7); g.fill();
    g.fillStyle = '#f3d6a8'; for (const lx of [-48, -22, 20, 38]) g.fillRect(lx, -30, 12, 30); g.save(); g.translate(-58, -62); g.rotate(-.7 + .3 * Math.sin(t * 8)); g.fillRect(0, -4, -34, 8); g.restore();
    g.fillStyle = '#222'; g.beginPath(); g.arc(70, -88, 3.5, 0, 7); g.fill(); g.beginPath(); g.arc(99, -76, 5, 0, 7); g.fill(); g.restore(); });
}
