// 場景 0～4：鉤子、追影子、星光洩密、不合理、心臟
import * as M from './model.mjs';
import { globe, IMG } from './globe.mjs';
import { C, clamp, smooth, lerp, text, bg, hash, roundRect, star, glow, nightSky, appear, since, stage, tri, arrow, frostGround, dot, chart, plane, cover, sunDisc, ease } from './kit.mjs';

// ===== 0. 鉤子 =====
export function hook(g, pl) {
  const t = pl.time, s2 = appear(pl, 2, 1.6), s4 = appear(pl, 4, .9), s5 = appear(pl, 5, .9);
  g.fillStyle = '#000'; g.fillRect(0, 0, 1920, 1080);
  if (s2 < 1) cover(g, IMG.PIA21590, 1.22 - .02 * t, 0, 30, 1 - s2);                       // 真實照片：緩緩拉遠
  if (s2 > 0 && s4 < 1) {                                                                    // 拉遠：探測船離開、回頭拍照
    const u = since(pl, 2), R = 360 - 60 * smooth(clamp(u / 9)), fall = appear(pl, 3, 1.5);
    g.save(); g.globalAlpha = s2 * (1 - s4); nightSky(g, t, .5);
    const hz = 1.15 * (1 - .45 * smooth(clamp(since(pl, 3) / 6)) * fall);
    const G = globe(g, { x: 760, y: 500, R, lon: 180 + t * 2, tilt: 40, sun: [-.10, .12, -1], haze: hz * 1.35, thick: .2 - .06 * fall, amb: .012 });
    if (pl.show < 3) {                                                                       // 探測船
      const v = smooth(clamp(u / 7)), x = lerp(1050, 1640, v), y = lerp(560, 800, v), sc = lerp(.55, 1.15, v);
      g.strokeStyle = 'rgba(160,190,255,.35)'; g.setLineDash([6, 12]); g.lineWidth = 2; g.beginPath(); g.moveTo(760, 440); g.lineTo(x, y); g.stroke(); g.setLineDash([]);
      probe(g, x, y, sc, -.35 + .03 * Math.sin(t));
      const f = u - 4.2; if (f > 0 && f < .7) { glow(g, x, y, 420, 'rgba(255,255,255,.95)', 1 - f / .7); g.fillStyle = `rgba(255,255,255,${.5 * (1 - f / .7)})`; g.fillRect(0, 0, 1920, 1080); }
      text(g, '2015 年 7 月　新視野號', 1640, 905, { size: 34, align: 'center', color: '#cfe0ff', alpha: appear(pl, 2, 2.5) });
    } else for (let i = 0; i < 620; i++) {                                                   // 天空往下掉
      const k = (hash(i) + t * (.05 + .07 * hash(i + 999))) % 1, a = hash(i + 50) * 6.283 + .05 * Math.sin(t + i), r = R * (1.2 - .2 * k);
      star(g, 760 + Math.cos(a) * r, 500 - Math.sin(a) * r, 1.6, '#bcd4ff', fall * Math.sin(k * Math.PI) * .9);
    }
    g.restore();
  }
  if (s4 > 0 && s5 < 1) { g.save(); g.globalAlpha = s4 * (1 - s5); frostGround(g, t, clamp(since(pl, 4) / 6), 1); g.restore(); }   // 地面：空氣結霜落下
  if (s5 > 0) {                                                                              // 推測 vs 實際
    g.save(); g.globalAlpha = s5; nightSky(g, t, .5);
    const v = smooth(clamp((since(pl, 5) - 1) / 8)), yr = Math.round(lerp(1989, 2016, v)), q = appear(pl, 6, .8);
    const beat = 1 + .05 * q * Math.sin(t * 4);
    globe(g, { x: 530, y: 480, R: 235, lon: 180 + t * 3, tilt: 35, sun: [-.2, .15, -1], haze: 1 * (1 - .92 * v), thick: .16, amb: .02 });
    globe(g, { x: 1390, y: 480, R: 235, lon: 180 + t * 3, tilt: 35, sun: [-.2, .15, -1], haze: (.75 + .5 * v) * beat, thick: .13 + .22 * v, amb: .02 });
    text(g, '直覺的推測', 530, 850, { size: 44, align: 'center', color: C.mute }); text(g, '實際量到的', 1390, 850, { size: 44, align: 'center', color: C.blue });
    text(g, `${yr}`, 960, 500, { size: 78, align: 'center' });
    text(g, `× ${lerp(1, 2.8, v).toFixed(1)}`, 1390, 500, { size: 84, align: 'center', color: C.yellow });
    g.restore();
  }
}
function probe(g, x, y, s, a) {
  g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s);
  g.fillStyle = '#8f7a45'; g.beginPath(); g.moveTo(-46, 26); g.lineTo(40, 30); g.lineTo(24, -10); g.lineTo(-30, -10); g.closePath(); g.fill();
  g.fillStyle = '#c9a95a'; g.fillRect(-30, -16, 54, 10);
  const d = g.createLinearGradient(-50, -50, 50, -20); d.addColorStop(0, '#f2f4fa'); d.addColorStop(1, '#8e98ad'); g.fillStyle = d;
  g.beginPath(); g.ellipse(-2, -34, 56, 16, 0, 0, 7); g.fill(); g.strokeStyle = '#dfe6f5'; g.lineWidth = 3; g.beginPath(); g.moveTo(-2, -34); g.lineTo(-2, -70); g.stroke();
  g.fillStyle = '#4a4f5e'; g.fillRect(40, 6, 62, 14); g.restore();
}

// ===== 1. 一架飛機去追一個影子 =====
export function shadow(g, pl) {
  const t = pl.time, S = n => stage(pl, n);
  nightSky(g, t, .55);
  if (pl.show <= 1) {                                                                        // 望遠鏡裡的小光點
    const z = smooth(clamp((since(pl, 1) - 1) / 8));
    g.save(); g.beginPath(); g.arc(960, 470, 400, 0, 7); g.clip(); g.fillStyle = '#03050c'; g.fillRect(500, 0, 920, 900);
    for (let i = 0; i < 150; i++) { const k = 1 + z * 2.2, x = 960 + (hash(i) - .5) * 860 * k + Math.sin(t * .3) * 14, y = 470 + (hash(i + 300) - .5) * 860 * k; star(g, x, y, 1 + hash(i + 9) * 2.2, '#cfdcff', .75); }
    const n = 5, px = 10 + 30 * z;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const d = Math.hypot(i - 2, j - 2), v = clamp(1.05 - d * .42 + .16 * Math.sin(t * 7 + i * 3 + j * 5)); g.fillStyle = `rgba(255,232,205,${v})`; g.fillRect(960 + (i - 2.5) * px, 470 + (j - 2.5) * px, px + .5, px + .5); }
    g.restore();
    g.strokeStyle = '#33405f'; g.lineWidth = 18; g.beginPath(); g.arc(960, 470, 408, 0, 7); g.stroke();
    g.strokeStyle = 'rgba(255,204,77,.8)'; g.lineWidth = 3; const b = 130 + 8 * Math.sin(t * 3); for (let q = 0; q < 4; q++) { g.beginPath(); g.arc(960, 470, b, q * 1.571 + .3, q * 1.571 + 1.27); g.stroke(); }
    text(g, '這就是冥王星', 960, 700, { size: 40, align: 'center', color: C.yellow, alpha: appear(pl, 1) });
  } else if (pl.show === 2) {                                                                // 排成一線
    const a = appear(pl, 2, .8), py = 470 + (tri(since(pl, 2) * .13 + .06) - .5) * 620;
    g.save(); g.globalAlpha = a;
    for (let i = 0; i < 25; i++) { const y = 170 + i * 25, blocked = Math.abs(y - py) < 62, x1 = blocked ? 870 : 1920, off = (t * 260 + i * 37) % 90;
      g.strokeStyle = 'rgba(255,226,150,.5)'; g.lineWidth = 2.5; g.setLineDash([46, 44]); g.lineDashOffset = -off; g.beginPath(); g.moveTo(190, y); g.lineTo(x1, y); g.stroke(); }
    g.setLineDash([]);
    const sg = g.createLinearGradient(870, 0, 1920, 0); sg.addColorStop(0, 'rgba(0,0,0,.95)'); sg.addColorStop(1, 'rgba(0,0,0,.75)');
    const E = globe(g, { tex: 'earth', x: 1560, y: 470, R: 190, lon: 190 - t * 4, tilt: 10, sun: [-1, .1, .7], haze: .5, thick: .05, amb: .05, gain: 1.35 });
    g.fillStyle = sg; g.fillRect(880, py - 60, 1040, 120);
    glow(g, 150, 470, 230, 'rgba(255,225,150,.9)', 1); star(g, 150, 470, 34, '#fff6dc', 1);
    globe(g, { x: 880, y: py, R: 62, lon: 180, tilt: 20, sun: [-1, .1, .35], amb: .05 });
    text(g, '遙遠的星星', 170, 860, { size: 36, align: 'center', color: C.yellow }); text(g, '冥王星', 880, 860, { size: 36, align: 'center' }); text(g, '影子掃過地球', 1560, 860, { size: 36, align: 'center', color: C.blue });
    g.restore();
  } else if (pl.show <= 5) earthChase(g, pl, t); else chase2011(g, pl, t);
}
// 1988 年影子由東往西；飛機在夏威夷以南約 5,500 公里（南緯約 29 度），澳洲東岸也看得到
const PATH = u => ({ x: lerp(1560, 330, u), y: lerp(606, 640, u) });
function earthChase(g, pl, t) {
  const R = 440, cx = 960, cy = 470, u = pl.show >= 5 ? clamp((since(pl, 5) - 1) / 10) : clamp((since(pl, 3) % 11) / 8);
  globe(g, { tex: 'earth', x: cx, y: cy, R, lon: 195, tilt: -8, sun: [-.3, .2, .9], haze: .6, thick: .05, amb: .1, gain: 1.15 });
  const inE = (f) => { g.save(); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.clip(); f(); g.restore(); };
  const sh = PATH(u), r = R * .187;                                                          // 影子直徑約 2,400 公里，依真實比例
  inE(() => { const a4 = appear(pl, 4, .8); if (a4 > 0) { const p0 = PATH(0), p1 = PATH(1); g.save(); g.globalAlpha = .28 * a4; g.strokeStyle = C.yellow; g.lineWidth = r * 2; g.beginPath(); g.moveTo(p0.x, p0.y); g.lineTo(p1.x, p1.y); g.stroke(); g.restore(); }
    const sg = g.createRadialGradient(sh.x, sh.y, r * .6, sh.x, sh.y, r * 1.1); sg.addColorStop(0, 'rgba(0,0,8,.92)'); sg.addColorStop(1, 'rgba(0,0,8,0)'); g.fillStyle = sg; g.beginPath(); g.arc(sh.x, sh.y, r * 1.1, 0, 7); g.fill(); });
  if (pl.show === 3) { const left = Math.max(0, Math.round(100 * (1 - clamp((u - .38) / .22)))); text(g, '1988 年 6 月', 100, 130, { size: 54, color: '#fff' });
    text(g, `${left}`, 1700, 480, { size: 130, align: 'center', color: C.yellow }); text(g, '秒', 1700, 560, { size: 44, align: 'center', color: C.yellow });
    g.strokeStyle = C.yellow; g.lineWidth = 10; g.beginPath(); g.arc(1700, 450, 140, -1.571, -1.571 + 6.283 * left / 100); g.stroke(); }
  if (pl.show >= 4) { text(g, '影子大多落在海上', 100, 130, { size: 48, color: C.yellow, alpha: appear(pl, 4) }); }
  if (pl.show >= 5) { const v = smooth(clamp(since(pl, 5) / 4.2)), T = PATH(.44), x = lerp(1130, T.x, v), y = lerp(300, T.y, v) - 60 * Math.sin(v * Math.PI);
    g.strokeStyle = 'rgba(255,255,255,.6)'; g.setLineDash([10, 12]); g.lineWidth = 3; g.beginPath(); for (let k = 0; k <= 20; k++) { const w = v * k / 20, X = lerp(1130, T.x, w), Y = lerp(300, T.y, w) - 60 * Math.sin(w * Math.PI); k ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.stroke(); g.setLineDash([]);
    plane(g, x, y, .85, lerp(1.5, 2.1, v) + (v >= 1 ? Math.sin(t) * .06 : 0)); if (v >= 1) { g.strokeStyle = C.teal; g.lineWidth = 4; g.beginPath(); g.arc(x, y, 60 + 10 * Math.sin(t * 4), 0, 7); g.stroke(); } }
}
// 海面放大圖：影子路線往北偏 200 公里（1 公里＝0.55 畫素）
function sea(g, t) {
  bg(g, '#0b2c4d', '#061a30');
  for (let i = 0; i < 260; i++) { const x = (hash(i) * 2100 + t * 12) % 2000 - 40, y = hash(i + 77) * 1080, a = .12 + .12 * Math.sin(t * 1.4 + i); g.strokeStyle = `rgba(150,205,240,${a})`; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 12 + hash(i + 5) * 16, 3.5, 5.9); g.stroke(); }
}
function chase2011(g, pl, t) {
  sea(g, t);
  const K = .55, rad = 1188 * K, shift = smooth(clamp(since(pl, 8) / 2.2)), y0 = 560, yc = y0 - 200 * K * shift * 1.0;
  const fin = pl.show >= 10 ? lerp(.12, .6, ease(clamp(since(pl, 10) / 3.6))) : 0;
  const sp = pl.show >= 7 && pl.show < 8 ? (since(pl, 7) * .42) % 1 : pl.show >= 10 ? fin : 0;
  const sx = lerp(2650, -700, sp);
  const lane = (y, col, dash, a) => { g.save(); g.globalAlpha = a; g.strokeStyle = col; g.lineWidth = 5; g.setLineDash(dash); g.lineDashOffset = t * 60; g.beginPath(); g.moveTo(0, y); g.lineTo(1920, y); g.stroke(); g.restore(); };
  if (sp > 0) { const sg = g.createRadialGradient(sx, yc, rad * .5, sx, yc, rad); sg.addColorStop(0, 'rgba(0,0,8,.82)'); sg.addColorStop(.92, 'rgba(0,0,8,.7)'); sg.addColorStop(1, 'rgba(0,0,8,0)'); g.fillStyle = sg; g.beginPath(); g.arc(sx, yc, rad, 0, 7); g.fill(); }
  lane(y0, 'rgba(255,255,255,.75)', [26, 22], pl.show >= 8 ? .45 : 1);
  if (pl.show >= 8) { lane(yc, C.yellow, [], appear(pl, 8, .6)); arrow(g, 1500, y0 - 6, 1500, yc + 12, C.red, 9, appear(pl, 8, 1.5)); text(g, '往北 200 公里', 1530, (y0 + yc) / 2 + 14, { size: 40, color: C.red, alpha: appear(pl, 8, 1.8) }); }
  const turn = pl.show >= 10 ? smooth(clamp(since(pl, 10) / 2)) : 0, px = 700 + 40 * Math.sin(t * .4), py = lerp(y0, yc, turn);
  g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 4; g.beginPath(); g.moveTo(-20, y0 + 130); g.quadraticCurveTo(350, y0 + 60, px - 60, py); g.stroke();
  plane(g, px, py, 1.5, -.12 - .55 * Math.sin(turn * Math.PI));
  if (pl.show === 6 || pl.show === 7) text(g, '2011 年　另一架飛機', 100, 130, { size: 50 });
  if (pl.show === 7) text(g, '影子時速 85,000 公里', 960, 250, { size: 70, align: 'center', color: C.yellow, alpha: appear(pl, 7, .5) });
  if (pl.show === 8 || pl.show === 9) { const m = pl.show === 8 ? 120 : lerp(120, 100, clamp(since(pl, 9) / 4)), hh = Math.floor(m / 60), mm = Math.floor(m % 60);
    text(g, '離影子抵達', 100, 110, { size: 38, color: '#bcd4ee' }); text(g, `${hh} 小時 ${String(mm).padStart(2, '0')} 分`, 100, 210, { size: 84, color: pl.show === 9 ? C.red : '#fff' });
    if (pl.show === 9) { text(g, '等航管同意', 1640, 330, { size: 36, align: 'center', color: C.red }); g.strokeStyle = C.red; g.lineWidth = 9; g.beginPath(); g.arc(1640, 200, 70, -1.57, -1.57 + 6.28 * clamp(since(pl, 9) / 4)); g.stroke(); text(g, '20 分', 1640, 215, { size: 38, align: 'center' }); } }
  if (pl.show >= 10) { const f = clamp((since(pl, 10) - 2) / .6); for (let k = 0; k < 3; k++) { const q = ((t * .7 + k / 3) % 1); g.strokeStyle = C.teal; g.globalAlpha = f * (1 - q); g.lineWidth = 6; g.beginPath(); g.arc(px, py, 40 + 150 * q, 0, 7); g.stroke(); g.globalAlpha = 1; } text(g, '正中央附近', 960, 240, { size: 60, align: 'center', color: C.teal, alpha: f }); }
}

// ===== 2. 一顆星星洩漏的祕密 =====
export function occult(g, pl) {
  const t = pl.time; nightSky(g, t, .45);
  if (pl.show <= 2) {
    const panel = (cx, air, u, on, lab) => {
      g.save(); g.globalAlpha = on; const R = 150, sy = 330, per = 9, v = (u / per) % 1.25, dx = lerp(-330, 330, clamp(v)), px = cx + dx;         // 冥王星移動，星星不動
      const D = Math.hypot(dx, 40) / R, H = .046, half = 1 + 1.9 * H;
      const fl = air ? M.refract((D - half) / H) : (D < 1 ? 0 : 1);
      glow(g, cx, sy + 40, 170, 'rgba(255,235,180,.95)', fl); star(g, cx, sy + 40, 15, '#fffaf0', fl);
      globe(g, { x: px, y: sy, R, lon: 180 + u * 4, tilt: 30, sun: [-.7, .3, .55], amb: .05, haze: air ? .75 : 0, thick: .16 });
      if (D < 1.0 && air) star(g, cx, sy + 40, 8, '#fff2d0', fl * .9);
      const x0 = cx - 340, w = 680, yb = 840, h = 200; g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, yb - h - 20); g.lineTo(x0, yb); g.lineTo(x0 + w, yb); g.stroke();
      g.strokeStyle = air ? C.blue : C.orange; g.lineWidth = 7; g.lineJoin = 'round'; g.beginPath();
      for (let k = 0; k <= 400; k++) { const q = k / 400; if (q > clamp(v)) break; const d = Math.hypot(lerp(-330, 330, q), 40) / R, f = air ? M.refract((d - half) / H) : (d < 1 ? 0 : 1); k ? g.lineTo(x0 + q * w, yb - f * h) : g.moveTo(x0, yb - f * h); } g.stroke();
      star(g, x0 + clamp(v) * w, yb - fl * h, 9, '#fff', 1); text(g, '星星的亮度', x0 + 14, yb - h - 34, { size: 28, color: C.mute, weight: 600 });
      text(g, lab, cx, 110, { size: 48, align: 'center', color: air ? C.blue : C.orange }); g.restore();
    };
    const a2 = appear(pl, 2, 1), sh = smooth(a2);
    panel(lerp(960, 500, sh), false, since(pl, 1) + .5, appear(pl, 1, .6), '沒有空氣：瞬間熄滅');
    if (a2 > 0) panel(1420, true, since(pl, 2), a2, '有空氣：慢慢變暗');
  } else if (pl.show === 3) {                                                                // 星光穿過空氣被折彎、散開
    const a = appear(pl, 3, .8), cx = 620, cy = 1230, R = 900; g.save(); g.globalAlpha = a;
    globe(g, { x: cx, y: cy, R, lon: 180 + t, tilt: 10, sun: [-.6, .8, .4], haze: .85, thick: .22, amb: .06 });
    for (let i = 0; i < 22; i++) { const h = (i / 21) ** 1.15 * 270, y = cy - R - 8 - h, bend = .62 * Math.exp(-h / 62);
      const X = x => x < cx ? y : y + bend * (x - cx) * Math.min(1, (x - cx) / 260);
      g.strokeStyle = `rgba(255,226,150,${.85 - .6 * Math.exp(-h / 70)})`; g.lineWidth = 3.5; g.beginPath(); for (let x = -10; x <= 1930; x += 24) x < 0 ? g.moveTo(x, X(x)) : g.lineTo(x, X(x)); g.stroke();
      for (let k = 0; k < 5; k++) { const x = (t * 380 + k * 400 + hash(i) * 400) % 2000 - 30; if (X(x) < 1080) star(g, x, X(x), 3.4, '#fff3cf', .85); } }
    for (const [s, x, y, w, col] of [['星光', 60, 60, 130, C.yellow], ['折彎、散開', 1560, 120, 270, C.blue]]) { g.fillStyle = 'rgba(4,8,20,.82)'; roundRect(g, x, y, w, 72, 16); g.fill(); text(g, s, x + w / 2, y + 52, { size: 44, align: 'center', color: col }); } g.restore();
  } else if (pl.show === 4) {                                                                // 從曲線反推空氣多濃
    const a = appear(pl, 4, .6), k = .5 + .5 * Math.sin(t * .9), H = lerp(.5, 1.7, k); g.save(); g.globalAlpha = a;
    const ch = { x: 130, y: 190, w: 980, h: 560 }; g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 3; g.beginPath(); g.moveTo(ch.x, ch.y); g.lineTo(ch.x, ch.y + ch.h); g.lineTo(ch.x + ch.w, ch.y + ch.h); g.stroke();
    for (const [hh, col, lw] of [[.5, 'rgba(255,255,255,.14)', 4], [1.1, 'rgba(255,255,255,.14)', 4], [1.7, 'rgba(255,255,255,.14)', 4], [H, C.blue, 9]]) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); for (let i = 0; i <= 200; i++) { const u = i / 200, f = M.refract((.42 - u) * 16 / hh + hh * 1.6); i ? g.lineTo(ch.x + u * ch.w, ch.y + (1 - f) * ch.h) : g.moveTo(ch.x, ch.y + (1 - f) * ch.h); } g.stroke(); }
    arrow(g, 1150, 470, 1290, 470, C.yellow, 10, 1);
    globe(g, { x: 1580, y: 470, R: 190, lon: 180 + t * 4, tilt: 30, sun: [-.4, .2, -.9], haze: .45 + .75 * k, thick: .1 + .28 * k, amb: .03 });
    text(g, '變暗的樣子', 620, 840, { size: 42, align: 'center', color: C.blue }); text(g, '空氣有多濃', 1580, 840, { size: 42, align: 'center', color: C.yellow }); g.restore();
  } else if (pl.show <= 6) {                                                                 // 十萬分之一：十萬個點裡的一個
    const a = appear(pl, 5, .4), n = Math.floor(100000 * smooth(clamp(since(pl, 5) / 3.4))), cols = 500, rows = 200; g.save(); g.globalAlpha = a;
    g.fillStyle = '#4d86d8'; const full = Math.floor(n / cols), dx = 3.5, dy = 3.9, x0 = 85, y0 = 70;
    for (let r = 0; r < Math.min(rows, full + 1); r++) { const m = r < full ? cols : n - full * cols; for (let c = 0; c < m; c++) g.fillRect(x0 + c * dx, y0 + r * dy, 2.1, 2.1); }
    text(g, '十萬個點＝地球的空氣', 960, 905, { size: 46, align: 'center', color: '#a9c8ff', alpha: clamp((since(pl, 5) - .4) / .6) });
    const b = appear(pl, 6, .5); if (b > 0) { const px = x0 + 352 * dx, py = y0 + 88 * dy; g.fillStyle = `rgba(3,6,14,${.62 * b})`; g.fillRect(0, 0, 1920, 856); star(g, px, py, 5, C.yellow, b); g.strokeStyle = C.yellow; g.lineWidth = 5; g.globalAlpha = a * b; g.beginPath(); g.arc(px, py, 46 + 8 * Math.sin(t * 4), 0, 7); g.stroke();
      text(g, '冥王星', px + 70, py - 16, { size: 52, color: C.yellow }); text(g, '地球的十萬分之一', px + 70, py + 48, { size: 42 }); }
    g.restore();
  } else {                                                                                   // 一次一次再量
    const a = appear(pl, 7, .6), D = M.MEZA, s = since(pl, 7), k = s / 1.0; g.save(); g.globalAlpha = a; const X = y => 160 + (y - 1986) / 38 * 1600;
    g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 4; g.beginPath(); g.moveTo(140, 660); g.lineTo(1780, 660); g.stroke();
    for (const y of [1990, 2000, 2010, 2020]) text(g, `${y}`, X(y), 725, { size: 32, align: 'center', color: C.mute });
    const yrs = [...D.map(d => d[0]), 2018.6, 2019.5, 2020.4, 2021.6, 2022.4, 2023.5];
    yrs.forEach((y, i) => { const u = k - i * .42; if (u < 0) return; const p = clamp(u / .5), q = clamp(u / 1.2), al = appear(pl, 8, .6), yy = 660 - 130 - (i % 3) * 95;
      g.strokeStyle = `rgba(111,168,255,${1 - q})`; g.lineWidth = 5; g.beginPath(); g.arc(X(y), yy, 20 + 110 * q, 0, 7); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 2; g.beginPath(); g.moveTo(X(y), 660); g.lineTo(X(y), yy); g.stroke();
      const col = al > 0 && Math.sin(t * 9) > 0 ? C.red : C.blue; glow(g, X(y), yy, 46, al > 0 ? 'rgba(255,90,110,.7)' : 'rgba(111,168,255,.6)', p); star(g, X(y), yy, 9 * p, col, 1); });
    text(g, '每一次掩星，再量一次', 960, 150, { size: 50, align: 'center', color: '#dfe9ff' }); g.restore();
  }
}

// ===== 3. 不合理的事 =====
const ORBV = { cx: 620, cy: 440, s: 8.6 };
const orbXY = (nu, r) => ({ x: ORBV.cx + Math.cos(nu) * r * ORBV.s, y: ORBV.cy - Math.sin(nu) * r * ORBV.s * .86 });
export function orbitScene(g, pl) {
  const t = pl.time; nightSky(g, t, .5);
  const yearOf = () => { if (pl.show < 2) return Math.min(1989.7, 1930 + since(pl, 1) * 5.8); if (pl.show < 3) return 1989.7; if (pl.show < 4) return lerp(1989.7, 2016.5, smooth(clamp(since(pl, 3) / Math.max(4, (pl.showT[4] ?? 1e9) - pl.showT[3] || 6)))); return 2016.5; };
  if (pl.show <= 4) {
    const y = pl.show < 3 ? yearOf() : lerp(1989.7, 2016.5, smooth(clamp(since(pl, 3) / 7))), o = M.orbit(y), p = orbXY(o.nu, o.r);
    g.save(); g.lineWidth = 3; g.strokeStyle = 'rgba(160,185,235,.5)'; g.setLineDash([]); const dr = smooth(clamp(since(pl, 1) / 3)); g.beginPath(); for (let i = 0; i <= 240 * dr; i++) { const nu = i / 240 * 6.2832, r = M.ORB.a * (1 - M.ORB.e ** 2) / (1 + M.ORB.e * Math.cos(nu)), q = orbXY(nu, r); i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y); } g.stroke(); g.restore();
    sunDisc(g, ORBV.cx, ORBV.cy, 30, t);
    if (pl.show >= 3) { g.strokeStyle = C.orange; g.lineWidth = 8; g.beginPath(); for (let i = 0; i <= 60; i++) { const q0 = M.orbit(lerp(1989.7, y, i / 60)), q = orbXY(q0.nu, q0.r); i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y); } g.stroke(); }
    g.strokeStyle = `rgba(255,214,120,${.75 * M.sunlight(y)})`; g.lineWidth = 2 + 8 * M.sunlight(y); g.setLineDash([24, 20]); g.lineDashOffset = -t * 140; g.beginPath(); g.moveTo(ORBV.cx, ORBV.cy); g.lineTo(p.x, p.y); g.stroke(); g.setLineDash([]);
    globe(g, { x: p.x, y: p.y, R: 48, lon: 180 + t * 20, tilt: 20, sun: [ORBV.cx - p.x, p.y - ORBV.cy, 60], amb: .12, haze: .5, thick: .2 });
    if (pl.show === 2) text(g, '離太陽最近', p.x + 70, p.y - 46, { size: 38, color: C.yellow, alpha: appear(pl, 2) });
    const L = M.sunlight(y), bx = 1450; text(g, `${Math.floor(pl.show < 2 ? Math.min(y, 1989) : y)}`, bx + 60, 220, { size: 96, align: 'center', font: 'Menlo, monospace' });
    const al = appear(pl, 2, .8); if (al > 0) { g.save(); g.globalAlpha = al; roundRect(g, bx - 20, 290, 160, 470, 22); g.fillStyle = 'rgba(255,255,255,.08)'; g.fill(); const h = 450 * L, gr = g.createLinearGradient(0, 300, 0, 750); gr.addColorStop(0, '#fff0b0'); gr.addColorStop(1, '#ff9a3a'); roundRect(g, bx - 10, 750 - h, 140, h, 16); g.fillStyle = gr; g.fill();
      for (let i = 0; i < 12; i++) star(g, bx + 10 + hash(i) * 100, 750 - ((t * 60 + hash(i + 4) * h) % h), 3, '#fff', .6);
      text(g, `${Math.round(L * 100)}%`, bx + 170, 760 - h + 18, { size: 60, color: C.yellow }); text(g, '收到的陽光', bx + 60, 830, { size: 38, align: 'center', color: C.yellow }); g.restore(); }
  } else if (pl.show === 5) {                                                                // 氮冰 ⇄ 氮氣
    const a = appear(pl, 5, .7), c = (since(pl, 5) * .16) % 1, day = .5 + .5 * Math.sin(c * 6.283 - .2); g.save(); g.globalAlpha = a;
    bg(g, '#050916', '#0b1630'); glow(g, lerp(200, 1720, c), 130 + 260 * (1 - day), 420, 'rgba(255,220,140,.85)', day); sunDisc(g, lerp(200, 1720, c), 180 + 420 * (1 - day), 46, t, day);
    const gy = 800; g.fillStyle = `rgb(${lerp(120, 232, .4 + .6 * day) | 0},${lerp(135, 226, .4 + .6 * day) | 0},${lerp(175, 222, .4 + .6 * day) | 0})`; g.beginPath(); g.moveTo(0, 1080); g.lineTo(0, gy); for (let x = 0; x <= 1920; x += 30) g.lineTo(x, gy + 14 * Math.sin(x * .011) + 7 * Math.sin(x * .031)); g.lineTo(1920, 1080); g.fill();
    for (let i = 0; i < 420; i++) { const up = .5 - .5 * Math.cos(clamp((c + hash(i + 8) * .25) % 1) * 6.283), h = up * (120 + 560 * hash(i + 31)), x = hash(i) * 1960 - 20 + 40 * Math.sin(t * .6 + i); star(g, x, gy - 4 - h, 3.2, day > .45 ? '#bfe0ff' : '#f4f8ff', .35 + .6 * up); }
    text(g, '氮氣', 120, 200, { size: 46, color: C.blue }); text(g, '氮冰', 120, 900, { size: 46, color: '#20304e', shadow: false }); g.restore();
  } else if (pl.show <= 7) {                                                                 // 直覺往下，實測往上
    const a = appear(pl, 6, .6), ch = chart(g, { x: 190, y: 130, w: 1560, h: 660, x0: 1986, x1: 2018, y0: 0, y1: 14, xt: [1990, 2000, 2010], a, yl: '地面氣壓（微巴）' });
    const v = smooth(clamp(since(pl, 6) / 4)); g.save(); g.globalAlpha = a; g.setLineDash([22, 16]); g.lineWidth = 7; g.strokeStyle = C.mute; g.beginPath(); for (let k = 0; k <= 80 * v; k++) { const yy = 1988.4 + k / 80 * 28, p = 4.28 * Math.exp(-(k / 80) * 1.6); k ? g.lineTo(ch.X(yy), ch.Y(p)) : g.moveTo(ch.X(yy), ch.Y(p)); } g.stroke(); g.setLineDash([]); text(g, '直覺：越來越薄', ch.X(2007), ch.Y(1.1) - 34, { size: 40, color: C.mute, alpha: clamp(v * 2 - 1) });
    if (pl.show >= 7) { const s = since(pl, 7), n = M.MEZA.length; let prev = null; M.MEZA.forEach(([y, p, e], i) => { const u = clamp((s - 1.5 - i * .75) / .45); if (u <= 0) return; const X = ch.X(y), Y = ch.Y(p), yy = lerp(Y - 130, Y, ease(u)); if (prev) { g.strokeStyle = `rgba(111,168,255,${.55 * u})`; g.lineWidth = 5; g.beginPath(); g.moveTo(prev[0], prev[1]); g.lineTo(X, Y); g.stroke(); } g.strokeStyle = '#cfe0ff'; g.lineWidth = 3; g.beginPath(); g.moveTo(X, ch.Y(p + e)); g.lineTo(X, ch.Y(p - e)); g.stroke(); dot(g, X, yy, 12, C.blue, u, t); prev = [X, Y]; });
      text(g, '實測', ch.X(2003.4), ch.Y(9.6), { size: 48, color: C.blue, alpha: clamp((s - 3) / .5) }); const q = clamp((s - 1.5 - n * .75) / .6); text(g, '× 2.8', ch.X(1994), ch.Y(9.5), { size: 120, align: 'center', color: C.yellow, alpha: q }); }
    g.restore();
  } else {                                                                                   // 鍋子離火越遠滾得越兇
    const a = appear(pl, 8, .5), s = since(pl, 8), v = smooth(clamp(s / 5)), q = appear(pl, 9, .8); g.save(); g.globalAlpha = a; bg(g, '#130b12', '#050308');
    for (let i = 0; i < 90; i++) { const k = (hash(i) + t * (.7 + hash(i + 3) * .7)) % 1, x = 330 + (hash(i + 20) - .5) * 190 * (1 - k * .75) + 14 * Math.sin(t * 5 + i), y = 800 - k * 260; glow(g, x, y, 60 * (1 - k) + 8, k < .4 ? 'rgba(255,215,110,.75)' : 'rgba(255,110,50,.6)', (1 - k) * .8); }
    const px = lerp(560, 1390, v), py = 640, boil = .2 + 1.1 * v; g.fillStyle = '#3b4356'; roundRect(g, px - 170, py - 100, 340, 230, 34); g.fill(); g.fillStyle = '#596379'; roundRect(g, px - 190, py - 112, 380, 30, 14); g.fill(); g.fillRect(px + 170, py - 50, 120, 24);
    g.fillStyle = '#7cc4ff'; g.beginPath(); g.moveTo(px - 160, py - 96); for (let x = -160; x <= 160; x += 8) g.lineTo(px + x, py - 112 - boil * (12 * Math.abs(Math.sin(x * .05 + t * 9)) + 9 * Math.sin(x * .13 - t * 13))); g.lineTo(px + 160, py - 96); g.fill();
    for (let i = 0; i < 150 * boil; i++) { const k = (hash(i + 5) + t * (.5 + .5 * hash(i + 60))) % 1; star(g, px + (hash(i + 90) - .5) * 300 * (1 + k * .7), py - 118 - k * 430 * boil, 3 + 5 * k, '#cfe6ff', (1 - k) * .55); }
    if (q > 0) { globe(g, { x: px, y: 330, R: 150 * q, lon: 180 + t * 8, tilt: 25, sun: [-1, .1, .5], haze: 1, thick: .25, amb: .06 }); text(g, '誰在加熱？', 800, 330, { size: 66, align: 'center', color: C.yellow, alpha: q }); }
    g.restore();
  }
}

// ===== 4. 會跳動的心臟 =====
const axis = (g, G, x, y, col) => { const a = G.at(90, 0, .45), b = G.at(-90, 0, .45); g.strokeStyle = col; g.lineWidth = 6; g.setLineDash([]); for (const p of [a, b]) { const k = 1 / 1.45; g.beginPath(); g.moveTo(x + (p.x - x) * k, y + (p.y - y) * k); g.lineTo(p.x, p.y); g.stroke(); } };
const heartGas = (g, G, t, n, amt, hmax = .34, onlyDay = false) => { for (let i = 0; i < n; i++) { const la = 22 + (hash(i) - .5) * 46, w = 20 * Math.sqrt(Math.max(0, 1 - ((la - 22) / 27) ** 2)), lo = 178 + (hash(i + 400) - .5) * 2 * w, k = (hash(i + 800) + t * (.12 + .1 * hash(i + 77))) % 1, p = G.at(la + k * 5 * Math.sin(i), lo + k * 14 * (hash(i + 3) - .5), k * hmax); if (p.z < 0 && p.rr < 1.02) continue; if (onlyDay && p.lit < 0) continue; star(g, p.x, p.y, 2.4, '#cfe8ff', amt * Math.sin(Math.min(1, k * 1.15) * Math.PI) * .95); } };
export function engine(g, pl) {
  const t = pl.time; nightSky(g, t, .5);
  if (pl.show <= 1) {                                                                        // 同一個太陽，光斑移動
    const a = appear(pl, 1, .5), v = smooth(clamp(since(pl, 1) / 7)), sl = lerp(-4, 50, v); sunDisc(g, 170, 470, 70, t);
    const G = globe(g, { x: 1060, y: 470, R: 340, lon: 180, tilt: 22, sun: [-Math.cos(sl * M.D2R) * .72, Math.sin(sl * M.D2R), .62], haze: .7, thick: .15, amb: .02, gain: 1.15, alpha: a });
    for (let i = 0; i < 9; i++) { const y = 470 + (i - 4) * 46 - 150 * v; g.strokeStyle = 'rgba(255,220,130,.5)'; g.lineWidth = 4; g.setLineDash([34, 26]); g.lineDashOffset = -t * 150; g.beginPath(); g.moveTo(270, 470 + (i - 4) * 12); g.lineTo(760, y); g.stroke(); } g.setLineDash([]);
  } else if (pl.show <= 3) {                                                                 // 23 度 vs 120 度
    const b = appear(pl, 3, 1), E = globe(g, { tex: 'earth', x: 520, y: 460, R: 230, lon: 120 - t * 40, roll: -23.4, sun: [-.6, .25, .8], haze: .5, thick: .06, amb: .06, gain: 1.3 }); axis(g, E, 520, 460, C.yellow); text(g, '23°', 520, 850, { size: 72, align: 'center', color: C.yellow });
    const rl = lerp(0, -120, ease(clamp(since(pl, 3) / 1.8))); const P = globe(g, { x: 1400, y: 460, R: 230, lon: 180 - t * 22, roll: rl, sun: [-.6, .25, .8], haze: .6, thick: .13, amb: .06, alpha: .25 + .75 * b }); axis(g, P, 1400, 460, C.red); text(g, `${Math.round(-rl)}°`, 1400, 850, { size: 72, align: 'center', color: C.red, alpha: b });
  } else if (pl.show === 4) {                                                                // 繞太陽一圈：極區長晝長夜
    const a = appear(pl, 4, .6), s = since(pl, 4), th = s * .55 + 1.2, cx = 960, cy = 450, rx = 640, ry = 250; g.save(); g.globalAlpha = a; g.strokeStyle = 'rgba(160,185,235,.4)'; g.lineWidth = 3; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 7); g.stroke();
    const px = cx + Math.cos(th) * rx, py = cy + Math.sin(th) * ry, front = Math.sin(th) > 0, P = () => { const G = globe(g, { x: px, y: py, R: 150 + 35 * Math.sin(th), lon: 180 - t * 30, roll: -90, tilt: 0, sun: [cx - px, py - cy, -Math.sin(th) * 520], haze: .5, thick: .13, amb: .035 }); axis(g, G, px, py, C.red); const n = G.at(90, 0, .75); const lit = G.at(90, 0).lit; text(g, lit > .12 ? '永晝' : lit < -.12 ? '永夜' : '', n.x + 20, n.y + 14, { size: 42, align: 'center', color: lit > 0 ? C.yellow : '#8fb0ff' }); };
    if (!front) P(); sunDisc(g, cx, cy, 52, t); if (front) P(); g.restore();
  } else if (pl.show === 5) {                                                                // 1988 → 2016 黑夜退去
    const a = appear(pl, 5, .6), yr = lerp(1980, 2016.5, smooth(clamp(since(pl, 5) / 8.5))), d = M.subsolar(yr); g.save(); g.globalAlpha = a; sunDisc(g, 130, 470, 60, t);
    const G = globe(g, { x: 1000, y: 470, R: 340, lon: 180 - t * 14, tilt: 0, roll: 0, sun: [-Math.cos(d * M.D2R), Math.sin(d * M.D2R), .12], haze: .55, thick: .14, amb: .02, gain: 1.2 }); axis(g, G, 1000, 470, C.red);
    const n = G.at(90, 0, .6); text(g, '北極', n.x + 70, n.y + 22, { size: 36, color: C.red }); text(g, `${Math.floor(yr)}`, 1640, 440, { size: 100, align: 'center', font: 'Menlo, monospace' }); text(g, d > 0 ? '北半球　天亮' : '北半球　黑夜', 1640, 530, { size: 42, align: 'center', color: d > 0 ? C.yellow : '#8fb0ff' }); g.restore();
  } else if (pl.show <= 8) {                                                                 // 拉近心形平原
    const z = smooth(clamp(since(pl, 6) / 5)), amt = clamp(since(pl, 8) / 3), R = lerp(340, 780, z), x = lerp(1000, 980, z), y = lerp(470, 560, z);
    const G = globe(g, { x, y, R, lon: 180 - 1.5 * Math.sin(t * .2), tilt: 18, sun: [-.45, .5, .8], haze: .6 + .4 * amt, thick: .12 + .06 * amt, amb: .03, gain: 1.12 });
    const b = appear(pl, 7, .7); if (b > 0 && pl.show === 7) { const p = G.at(22, 160), q = G.at(22, 196), k = ease(clamp(since(pl, 7) / 2)); g.strokeStyle = C.yellow; g.lineWidth = 6; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(lerp(p.x, q.x, k), lerp(p.y, q.y, k)); g.stroke(); text(g, '約 1,000 公里', (p.x + q.x) / 2, p.y - 26, { size: 42, align: 'center', color: C.yellow, alpha: b });
      const c = G.at(-2, 178), m = clamp((since(pl, 7) - .4) / 1.5); arrow(g, c.x, c.y - 30, c.x, c.y - 30 + 130 * m, C.teal, 8, m); text(g, '深約 3 公里', c.x + 34, c.y + 60, { size: 40, color: C.teal, alpha: m }); }
    if (amt > 0) heartGas(g, G, t, 900, amt, .42);
  } else if (pl.show === 9) {                                                                // 兩條真實計算的日照曲線
    const a = appear(pl, 9, .6), v = smooth(clamp(since(pl, 9) / 7)), ch = chart(g, { x: 170, y: 150, w: 980, h: 620, x0: 1988, x1: 2016.5, y0: .7, y1: 1.28, xt: [1990, 2000, 2010], a, yl: '收到的陽光' }); g.save(); g.globalAlpha = a;
    const ln = (f, col, lab, dy) => { let Y; g.strokeStyle = col; g.lineWidth = 9; g.beginPath(); for (let k = 0; k <= 120 * v; k++) { const yy = 1988.05 + k / 120 * 28.4; Y = ch.Y(f(yy)); k ? g.lineTo(ch.X(yy), Y) : g.moveTo(ch.X(yy), Y); } g.stroke(); const X = ch.X(1988.05 + v * 28.4); dot(g, X, Y, 12, col, 1, t); text(g, lab, Math.min(X + 10, 1010), Y + dy, { size: 40, align: 'center', color: col }); };
    ln(y => M.sunlight(y) / M.sunlight(1988.05), C.orange, '整顆星球', 62); ln(y => M.daily(25, y) / M.daily(25, 1988.05), C.teal, '心形平原', -66);
    const G = globe(g, { x: 1530, y: 460, R: 230, lon: 180, tilt: 20, sun: [-.4, .5, .8], haze: .4 + .9 * v, thick: .1 + .2 * v, amb: .04, gain: 1.1 }); heartGas(g, G, t, 260, .4 + .6 * v, .4); text(g, '本頻道自算（北緯 25 度）', 660, 860, { size: 26, align: 'center', color: C.mute, weight: 600 }); g.restore();
  } else if (pl.show === 10) {                                                               // 心跳：白天冒出、晚上結回
    const a = appear(pl, 10, .6), s = since(pl, 10), per = 3.2, ph = (s / per) % 1, day = Math.sin(ph * 6.283), up = clamp(.5 + .7 * day), sa = ph * 6.283; g.save(); g.globalAlpha = a;
    const beat = 1 + .018 * Math.exp(-((ph - .25) ** 2) / .004) + .012 * Math.exp(-((ph - .36) ** 2) / .003);
    const G = globe(g, { x: 760, y: 440, R: 350 * beat, lon: 180, tilt: 16, sun: [-Math.cos(sa), .35, Math.sin(sa) * .95 + .05], haze: .45 + .55 * up, thick: .11 + .08 * up, amb: .05, gain: 1.15 });
    for (let i = 0; i < 700; i++) { const la = 22 + (hash(i) - .5) * 46, w = 20 * Math.sqrt(Math.max(0, 1 - ((la - 22) / 27) ** 2)), lo = 178 + (hash(i + 400) - .5) * 2 * w, h = up * (.04 + .34 * hash(i + 9)), p = G.at(la, lo + h * 40 * (hash(i + 2) - .5), h); star(g, p.x, p.y, 2.5, '#d4ebff', .25 + .7 * up); }
    const ecg = u => { const k = ((u % 1) + 1) % 1; return 120 * Math.exp(-((k - .25) ** 2) / .0006) - 45 * Math.exp(-((k - .29) ** 2) / .0005) + 26 * Math.exp(-((k - .42) ** 2) / .002); }; g.strokeStyle = C.red; g.lineWidth = 6; g.lineJoin = 'round'; g.beginPath(); for (let x = 0; x <= 560; x += 4) { const u = (s - (560 - x) / 170) / per, yy = 520 - (u > 0 ? ecg(u) : 0); x ? g.lineTo(1250 + x, yy) : g.moveTo(1250, yy); } g.stroke(); star(g, 1810, 520 - ecg(s / per), 9, '#fff', 1);
    text(g, day > 0 ? '白天：往外推' : '晚上：收回來', 1530, 330, { size: 48, align: 'center', color: day > 0 ? C.yellow : '#8fb0ff' }); text(g, '電腦模型', 1530, 640, { size: 28, align: 'center', color: C.mute }); g.restore();
  } else {                                                                                   // 風：往自轉的反方向
    const a = appear(pl, 11, .6), f = appear(pl, 12, 1.5), G = globe(g, { x: 960, y: 465, R: 360 + 20 * f, lon: 180 - t * 12, tilt: 14, sun: [-.45, .35, .85], haze: .9, thick: .16, amb: .05, gain: 1.05, alpha: a });
    for (let i = 0; i < 190; i++) { const la = (hash(i) - .5) * 130, sp = 34 + 22 * hash(i + 4), lo = hash(i + 50) * 360 - t * (12 + sp); g.lineWidth = 3; for (let k = 0; k < 14; k++) { const p = G.at(la + 2 * Math.sin(lo * .03 + k * .1), lo + k * 1.9, .07 + .05 * hash(i + 6)), q = G.at(la + 2 * Math.sin(lo * .03 + (k + 1) * .1), lo + (k + 1) * 1.9, .07 + .05 * hash(i + 6)); if (p.z < 0 && p.rr < 1) continue; g.strokeStyle = `rgba(150,225,255,${a * (1 - k / 14) * (p.z < 0 ? .25 : .85)})`; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(q.x, q.y); g.stroke(); } }
    if (f < .5) { arrow(g, 760, 905, 1160, 905, C.orange, 10, a); text(g, '自轉', 1190, 920, { size: 42, color: C.orange, alpha: a }); arrow(g, 1160, 72, 760, 72, C.blue, 10, a); text(g, '風', 715, 88, { size: 42, align: 'right', color: C.blue, alpha: a }); }
  }
}
