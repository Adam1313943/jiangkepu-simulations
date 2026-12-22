// 場景：預告、一百萬人的城市、火星的好條件、第一關（發射窗口）
import * as M from './model.mjs';
import { C, clamp, smooth, lerp, text, bg, hash, roundRect, star, glow, nightSky, appear, since, arrow, dot, sunDisc, ease, layer, win } from './kit.mjs';
import { mars, earth, marsGround, person, dome, cup, starship, title, count, dog, bar, RED } from './parts.mjs';

// ===== 0. 預告（第 0 秒直接開始）=====
export function teaser(g, pl) {
  const t = pl.time;
  // 1 發射
  layer(g, win(pl, 0, 2, .5), () => {
    nightSky(g, t, .9); const s1 = since(pl, 1), up = Math.pow(Math.max(0, s1 - .8), 2) * 26;
    const d = g.createLinearGradient(0, 760, 0, 1080); d.addColorStop(0, '#1d2433'); d.addColorStop(1, '#090c14'); g.fillStyle = d; g.fillRect(0, 820, 1920, 260);
    g.fillStyle = '#2b3446'; g.fillRect(1010, 300, 46, 520); for (let k = 0; k < 13; k++) { g.strokeStyle = '#3d4860'; g.lineWidth = 3; g.beginPath(); g.moveTo(1010, 320 + k * 38); g.lineTo(1056, 340 + k * 38); g.stroke(); }
    for (let i = 0; i < 24; i++) { const k = (hash(i) + t * .35) % 1; glow(g, 960 + (hash(i + 1) - .5) * 600 * k, 820 - 40 * k, 90 + 160 * k, 'rgba(200,190,180,.35)', clamp(s1 * 2) * (1 - k)); }
    starship(g, 960, 820 - up, 1.05, clamp(s1 * 1.5), t);
    glow(g, 960, 840 - up * .2, 400, 'rgba(255,170,80,.35)', clamp(s1));
  });
  // 2 火星上的一杯溫水
  layer(g, win(pl, 2, 3, .6), () => {
    marsGround(g, t, { horizon: 640 }); const s2 = since(pl, 2);
    g.fillStyle = '#6b7381'; roundRect(g, 640, 760, 640, 30, 10); g.fill(); g.fillRect(700, 790, 24, 200); g.fillRect(1196, 790, 24, 200);
    cup(g, 960, 760, 1.6, t, { boil: smooth(clamp((s2 - 1.2) / 1.5)) });
    text(g, '37°C', 1180, 520, { size: 64, color: '#ffd6a0' });
  });
  // 3 八個人走進玻璃城
  layer(g, win(pl, 3, 4, .6), () => {
    const s3 = since(pl, 3); bg(g, '#e9b483', '#c27a4c'); g.fillStyle = '#a8643f'; g.fillRect(0, 760, 1920, 320);
    dome(g, 1220, 770, 420, { inner: gg => { gg.fillStyle = '#2d6a3e'; gg.fillRect(800, 560, 840, 220); for (let i = 0; i < 30; i++) { gg.fillStyle = `rgba(${40 + 40 * hash(i)},${120 + 60 * hash(i + 1)},70,.9)`; gg.beginPath(); gg.arc(820 + hash(i + 2) * 800, 700 - 160 * hash(i + 3), 30 + 40 * hash(i + 4), 0, 7); gg.fill(); } } });
    for (let i = 0; i < 8; i++) { const k = clamp((s3 * .9 - i * .25) / 3), x = lerp(120 + i * 60, 900, smooth(k)); person(g, x, 900, 1.4, i % 2 ? '#ffd28a' : '#e9eef8', 1 - clamp((k - .92) * 12), s3 * 6 + i); }
    const door = smooth(clamp((s3 - 4.2) / .8)); g.fillStyle = '#3c4658'; g.fillRect(880, 770 - 150 * door, 50, 150 * door);
  });
  // 4 氧氣一點一點不見
  layer(g, win(pl, 4, 5, .6), () => {
    const s4 = since(pl, 4), o2 = lerp(20.9, 14.5, smooth(clamp(s4 / 5))); bg(g, '#1a1010', '#080505');
    dome(g, 960, 860, 520, { glass: 'rgba(170,220,255,.10)', inner: gg => { gg.fillStyle = `rgba(30,${lerp(100, 50, (20.9 - o2) / 6.4)},50,1)`; gg.fillRect(440, 340, 1040, 520); } });
    text(g, '氧氣', 960, 520, { size: 60, align: 'center', color: '#cfe0ff' }); text(g, `${o2.toFixed(1)}%`, 960, 700, { size: 200, align: 'center', color: o2 < 17 ? '#ff6a6a' : '#fff' });
    if (o2 < 17) glow(g, 960, 620, 600, 'rgba(255,40,40,.25)', .5 + .5 * Math.sin(t * 6));
  });
  // 5 此刻本該在路上的星艦
  layer(g, win(pl, 5, 6, .6), () => {
    const s5 = since(pl, 5); nightSky(g, t, 1); earth(g, 260, 820, 150, t); mars(g, 1640, 300, 120, t);
    g.strokeStyle = 'rgba(255,204,77,.55)'; g.setLineDash([16, 14]); g.lineWidth = 4; g.beginPath(); g.moveTo(380, 720); g.quadraticCurveTo(980, 280, 1520, 330); g.stroke(); g.setLineDash([]);
    const u = clamp(.25 + s5 / 12), x = (1 - u) * (1 - u) * 380 + 2 * u * (1 - u) * 980 + u * u * 1520, y = (1 - u) * (1 - u) * 720 + 2 * u * (1 - u) * 280 + u * u * 330;
    starship(g, x, y, .22, 0, t, 1, 1.15); text(g, '？', x + 50, y - 60, { size: 90, color: C.yellow, alpha: clamp((s5 - 1.5) * 2) });
  });
  // 6 硬切：日期
  if (pl.show >= 6) { const s6 = since(pl, 6); g.fillStyle = '#000'; g.fillRect(0, 0, 1920, 1080); const a = '2016 年 9 月 27 日', b = '墨西哥・瓜達拉哈拉', n = Math.floor(s6 * 14);
    text(g, a.slice(0, n), 960, 500, { size: 96, align: 'center', color: '#fff' }); text(g, b.slice(0, Math.max(0, n - a.length - 3)), 960, 620, { size: 58, align: 'center', color: '#cdd6e6' }); }
}

// ===== 1. 一百萬人的城市 =====
const CITY = Array.from({ length: 700 }, (_, i) => { const r = Math.sqrt(hash(i)) * .9, a = hash(i + 999) * 6.283; return [Math.cos(a) * r, Math.sin(a) * r * .45, hash(i + 77)]; });
export function city(g, pl) {
  const t = pl.time, s2 = since(pl, 2);
  nightSky(g, t, .7);
  const z = lerp(1, 1.25, smooth(clamp(t / 40)));
  layer(g, 1 - appear(pl, 5, .8), () => {
    g.save(); g.translate(960, 560); g.scale(z, z); g.translate(-960, -560);
    mars(g, 960, 1320, 900, t * .3, { lon: 160 });
    const n = pl.show >= 2 ? Math.floor(1000000 * ease(clamp(s2 / 3.5))) : 0, shown = Math.min(CITY.length, Math.ceil(n / 1000000 * CITY.length));
    for (let i = 0; i < shown; i++) { const [x, y, m] = CITY[i]; glow(g, 960 + x * 520, 560 + y * 300, 14, 'rgba(255,220,150,.9)', .6 + .4 * Math.sin(t * 2 + m * 9)); }
    if (pl.show >= 1) for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, x = 960 + Math.cos(a) * 150 * appear(pl, 1, 2), y = 560 + Math.sin(a) * 60 * appear(pl, 1, 2); dome(g, x, y + 10, 42, { a: appear(pl, 1, 1.5), ribs: 4 }); }
    g.restore();
    if (pl.show >= 2) { text(g, count(pl.show >= 2 ? Math.floor(1000000 * ease(clamp(s2 / 3.5))) : 0), 960, 200, { size: 120, align: 'center', color: C.yellow }); text(g, '人', 960, 270, { size: 48, align: 'center', color: '#ffe7b0' }); }
    text(g, '2016　國際太空大會', 110, 120, { size: 44, color: '#dfe9ff', alpha: win(pl, 1, 3) });
  });
  // 3、4 網友提問與回答
  layer(g, win(pl, 3, 5, .6), () => {
    g.fillStyle = 'rgba(8,12,24,.72)'; g.fillRect(0, 0, 1920, 1080);
    const q = appear(pl, 3, .6), r = appear(pl, 4, .5);
    g.save(); g.globalAlpha *= q; g.fillStyle = '#1e2a44'; roundRect(g, 360, 260, 1000, 200, 40); g.fill(); text(g, '2050 年，火星上', 420, 340, { size: 60 }); text(g, '會有一百萬人嗎？', 420, 420, { size: 60 }); g.restore();
    g.save(); g.globalAlpha *= r; g.fillStyle = '#2b6fd8'; roundRect(g, 1120, 560, 420, 220, 50); g.fill(); text(g, '會', 1330, 715, { size: 150 * (1 + .15 * Math.max(0, 1 - since(pl, 4) * 3)), align: 'center' }); g.restore();
  });
  // 5 清單
  layer(g, appear(pl, 5, .8), () => {
    const items = ['一天多長', '重力', '水', '燃料', '氧氣']; items.forEach((s, i) => { const a = clamp((since(pl, 5) - i * .35) * 2); g.save(); g.globalAlpha *= a; g.fillStyle = 'rgba(30,40,64,.9)'; roundRect(g, 560, 190 + i * 150, 800, 110, 26); g.fill(); g.restore(); text(g, s, 640, 265 + i * 150, { size: 54, alpha: a }); text(g, '？', 1290, 268 + i * 150, { size: 60, color: C.yellow, alpha: a }); });
  });
}

// ===== 2. 火星的好條件 =====
function clock(g, x, y, r, hrs, label, col, sub) {
  g.fillStyle = 'rgba(20,28,48,.9)'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = col; g.lineWidth = 8; g.stroke();
  for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = i % 6 ? 3 : 6; g.beginPath(); g.moveTo(x + Math.sin(a) * r * .82, y - Math.cos(a) * r * .82); g.lineTo(x + Math.sin(a) * r * .92, y - Math.cos(a) * r * .92); g.stroke(); }
  const a = hrs / 24 * 6.283; g.strokeStyle = '#fff'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(a) * r * .7, y - Math.cos(a) * r * .7); g.stroke(); glow(g, x, y, 14, col, 1);
  text(g, label, x, y + r + 70, { size: 52, align: 'center', color: col }); text(g, sub, x, y + r + 130, { size: 44, align: 'center' });
}
const SUPERIOR = Array.from({ length: 60 }, (_, i) => { const a = i / 60 * 6.283; return [Math.cos(a) * (1 + .25 * Math.sin(a * 3) + .1 * Math.cos(a * 5)), Math.sin(a) * (.42 + .12 * Math.cos(a * 2))]; });
export function assets(g, pl) {
  const t = pl.time; nightSky(g, t, .6);
  // 1 一天多長
  layer(g, win(pl, 0, 2), () => { const s = since(pl, 1), h = (s * 3) % 26; clock(g, 620, 460, 230, Math.min(h, 24), '地球', '#6fa8ff', '24 小時'); clock(g, 1300, 460, 230, Math.min(h, 24.66), '火星', RED, '24 小時 40 分'); });
  // 2 重力
  layer(g, win(pl, 2, 3), () => {
    const s = since(pl, 2), jE = Math.max(0, Math.sin(s * 2.2)) * 60, jM = Math.max(0, Math.sin(s * 2.2 * .62)) * 160;
    g.fillStyle = '#2c3c5c'; g.fillRect(260, 820, 560, 20); g.fillStyle = '#7a3d28'; g.fillRect(1100, 820, 560, 20);
    person(g, 540, 820 - jE, 1.8, '#cfe0ff'); person(g, 1380, 820 - jM, 1.8, '#ffd2b0');
    text(g, '地球　60 公斤', 540, 300, { size: 56, align: 'center', color: '#6fa8ff' }); text(g, '火星　≈ 23 公斤', 1380, 300, { size: 56, align: 'center', color: RED }); text(g, '重力約地球的 0.38 倍', 960, 960, { size: 44, align: 'center', color: C.mute });
  });
  // 3 地底的冰
  layer(g, win(pl, 3, 4), () => {
    const s = since(pl, 3); g.fillStyle = '#c98a62'; g.fillRect(0, 0, 1920, 330); marsGround(g, t, { horizon: 300, a: 1 });
    g.fillStyle = '#6b3a28'; g.fillRect(0, 380, 1920, 700); const ice = smooth(clamp((s - 1.2) / 1.2));
    g.fillStyle = `rgba(200,235,255,${.85 * ice})`; g.beginPath(); g.moveTo(200, 560); for (let x = 200; x <= 1720; x += 20) g.lineTo(x, 560 + 30 * Math.sin(x * .01)); for (let x = 1720; x >= 200; x -= 20) g.lineTo(x, 700 + 25 * Math.sin(x * .013 + 1)); g.fill();
    for (let i = 0; i < 4; i++) { const k = (s * .6 + i / 4) % 1; g.strokeStyle = `rgba(120,255,200,${.8 * (1 - k)})`; g.lineWidth = 4; g.beginPath(); g.arc(960, 220, 60 + 420 * k, .3, 2.84); g.stroke(); }
    g.fillStyle = '#d0d6e0'; g.fillRect(930, 190, 60, 24); text(g, '雷達', 1010, 200, { size: 38 });
    layer(g, smooth(clamp((s - 3.5) / 1)), () => { g.save(); g.translate(1480, 880); g.scale(150, 150); g.beginPath(); SUPERIOR.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.restore(); g.fillStyle = 'rgba(80,150,255,.8)'; g.fill(); text(g, '≈ 蘇必略湖的水量', 1480, 1010, { size: 40, align: 'center' }); text(g, '烏托邦平原地底的冰', 960, 640, { size: 46, align: 'center', color: '#0b2236', alpha: ice, shadow: false }); });
  });
  // 4 在火星做燃料
  layer(g, win(pl, 4, 5), () => {
    const s = since(pl, 4), chip = (x, y, s1, col, a) => { if (a <= 0) return; g.save(); g.globalAlpha *= a; g.fillStyle = col; roundRect(g, x - 120, y - 60, 240, 120, 30); g.fill(); g.restore(); text(g, s1, x, y + 22, { size: 60, align: 'center', alpha: a }); };
    const a1 = clamp(s * 1.2), a2 = clamp(s - 1.2), a3 = clamp(s - 3), a4 = clamp(s - 5);
    chip(360, 380, '氫', '#4b6fb8', a1); text(g, '從地球帶去', 360, 490, { size: 34, align: 'center', color: C.mute, alpha: a1 }); text(g, '＋', 580, 400, { size: 80, align: 'center', alpha: a2 });
    chip(800, 380, '二氧化碳', '#a0563c', a2); text(g, '火星的空氣', 800, 490, { size: 34, align: 'center', color: C.mute, alpha: a2 }); arrow(g, 960, 380, 1140, 380, C.yellow, 8, a3);
    chip(1300, 300, '甲烷', '#3f8d6c', a3); chip(1300, 470, '水', '#3a83c9', a3); text(g, '燃料', 1460, 320, { size: 40, color: C.green, alpha: a3 });
    arrow(g, 1300, 540, 1300, 700, '#9fd3ff', 7, a4); text(g, '電解', 1330, 630, { size: 36, color: '#9fd3ff', alpha: a4 }); chip(1180, 780, '氫', '#4b6fb8', a4); chip(1440, 780, '氧', '#5fb6e8', a4);
  });
  // 5～8 毅力號的製氧實驗
  layer(g, win(pl, 5, 9), () => {
    const s = since(pl, 6), grams = pl.show >= 6 ? 122 * ease(clamp(s / 3)) : 0;
    marsGround(g, t, { horizon: 520, a: .9 }); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, 0, 1920, 1080);
    g.fillStyle = '#c8b27a'; roundRect(g, 620, 520, 300, 220, 20); g.fill(); g.strokeStyle = '#7d6a3f'; g.lineWidth = 4; g.stroke(); text(g, '製氧機', 770, 650, { size: 44, align: 'center', color: '#3b2f14', shadow: false });
    for (let i = 0; i < 12; i++) { const k = (t * .7 + i / 12) % 1; glow(g, lerp(400, 620, k), 600 + 20 * Math.sin(i), 12, 'rgba(230,140,100,.9)', 1); glow(g, lerp(920, 1150, k), 560 - 40 * k, 12, 'rgba(140,220,255,.95)', 1); }
    text(g, '火星空氣', 380, 520, { size: 36, color: DUSTC }); text(g, '氧氣', 1170, 500, { size: 36, color: '#9fe0ff' });
    if (pl.show >= 6) { text(g, `${grams.toFixed(0)} 公克`, 1450, 700, { size: 100, align: 'center', color: '#9fe0ff' }); text(g, '兩年多累計', 1450, 770, { size: 36, align: 'center', color: C.mute }); }
    dog(g, 1350, 1000, 1.3, appear(pl, 7, .6), t); text(g, '≈ 一隻小狗呼吸 10 小時', 1000, 1000, { size: 46, align: 'right', color: '#ffe0b0', alpha: appear(pl, 7, .6) });
    layer(g, appear(pl, 8, .5), () => { g.strokeStyle = C.yellow; g.lineWidth = 5; roundRect(g, 600, 500, 340, 260, 24); g.stroke(); text(g, '測試機', 770, 470, { size: 46, align: 'center', color: C.yellow }); });
  });
  // 9～11 清單打勾 → 問號 → 一關一關
  layer(g, appear(pl, 9, .7), () => {
    g.fillStyle = 'rgba(5,8,16,.85)'; g.fillRect(0, 0, 1920, 1080); const items = ['一天多長', '重力', '水', '燃料', '氧氣'], q = appear(pl, 10, .6), gates = appear(pl, 11, .7);
    items.forEach((s1, i) => { const a = 1 - gates; g.save(); g.globalAlpha *= a; g.fillStyle = 'rgba(30,40,64,.9)'; roundRect(g, 560, 190 + i * 150, 800, 110, 26); g.fill(); g.restore(); text(g, s1, 640, 265 + i * 150, { size: 54, alpha: a }); text(g, '✓', 1290, 268 + i * 150, { size: 64, color: C.green, alpha: a * clamp((since(pl, 9) - i * .25) * 3) }); });
    text(g, '那為什麼還沒人出發？', 960, 1000, { size: 56, align: 'center', color: C.yellow, alpha: q * (1 - gates) });
    ['時間', '空氣', '輻射', '改造', '密閉', '人數'].forEach((s1, i) => { const a = gates * clamp((since(pl, 11) - i * .25) * 2), x = 260 + i * 280; g.save(); g.globalAlpha *= a; g.fillStyle = '#2a3552'; roundRect(g, x - 110, 380, 220, 300, 18); g.fill(); g.strokeStyle = C.yellow; g.lineWidth = 4; g.stroke(); g.restore(); text(g, `第${'一二三四五六'[i]}關`, x, 470, { size: 40, align: 'center', color: C.yellow, alpha: a }); text(g, s1, x, 600, { size: 66, align: 'center', alpha: a }); });
  });
}
const DUSTC = '#f0b48a';

// ===== 3. 第一關：發射窗口 =====
const AU = 250, OX = 820, OY = 540;
function kepler(k, e) { const Mn = Math.PI * k; let E = Mn; for (let i = 0; i < 8; i++) E -= (E - e * Math.sin(E) - Mn) / (1 - e * Math.cos(E)); const nu = 2 * Math.atan(Math.sqrt((1 + e) / (1 - e)) * Math.tan(E / 2)); return [M.A_T * (1 - e * Math.cos(E)), nu]; }
function orbits(g, t, aE, aM) {
  sunDisc(g, OX, OY, 34, t); for (const [r, col] of [[M.A_E, 'rgba(111,168,255,.4)'], [M.A_M, 'rgba(232,116,74,.45)']]) { g.strokeStyle = col; g.lineWidth = 3; g.beginPath(); g.arc(OX, OY, r * AU, 0, 7); g.stroke(); }
  const e = [OX + Math.cos(aE) * AU, OY - Math.sin(aE) * AU], m = [OX + Math.cos(aM) * M.A_M * AU, OY - Math.sin(aM) * M.A_M * AU];
  earth(g, e[0], e[1], 30, t); mars(g, m[0], m[1], 24, t); text(g, '地球', e[0], e[1] + 72, { size: 34, align: 'center', color: '#9cc3ff' }); text(g, '火星', m[0], m[1] + 64, { size: 34, align: 'center', color: '#ffb08a' }); return [e, m];
}
const EP = (d, e0) => e0 + 2 * Math.PI * d / M.T_E, MP = (d, m0) => m0 + 2 * Math.PI * d / M.T_M;
export function window_(g, pl) {
  const t = pl.time; nightSky(g, t, .7);
  title(g, '第一關', '時間', win(pl, 1, 2, .5), t);
  // 2～3 兩顆行星自由繞轉，距離一直變
  layer(g, win(pl, 2, 4, .6), () => {
    const d = since(pl, 2) * 30, aE = EP(d, .3), aM = MP(d, 2.6); const pos = []; layer(g, 1, () => {
      sunDisc(g, OX, OY, 34, t); for (const [r, col] of [[M.A_E, 'rgba(111,168,255,.4)'], [M.A_M, 'rgba(232,116,74,.45)']]) { g.strokeStyle = col; g.lineWidth = 3; g.beginPath(); g.arc(OX, OY, r * AU, 0, 7); g.stroke(); } });
    const e = [OX + Math.cos(aE) * AU, OY - Math.sin(aE) * AU], m = [OX + Math.cos(aM) * M.A_M * AU, OY - Math.sin(aM) * M.A_M * AU];
    if (pl.show >= 3) { g.strokeStyle = C.yellow; g.lineWidth = 3; g.setLineDash([10, 10]); g.beginPath(); g.moveTo(...e); g.lineTo(...m); g.stroke(); g.setLineDash([]);
      const km = Math.hypot(e[0] - m[0], e[1] - m[1]) / AU * M.AU_KM; text(g, `${Math.round(km / 1e4).toLocaleString()} 萬公里`, 1480, 300, { size: 64, align: 'center', color: C.yellow }); text(g, '最近 5,460 萬・最遠 4 億多', 1480, 380, { size: 36, align: 'center', color: C.mute }); }
    earth(g, e[0], e[1], 30, t); mars(g, m[0], m[1], 24, t); text(g, '地球', e[0], e[1] + 72, { size: 34, align: 'center', color: '#9cc3ff' }); text(g, '火星', m[0], m[1] + 64, { size: 34, align: 'center', color: '#ffb08a' });
    if (pl.show === 2) { arrow(g, 1500, 400, 1500, 300, '#9cc3ff', 6); text(g, '內圈 跑得快', 1540, 360, { size: 40, color: '#9cc3ff' }); arrow(g, 1500, 700, 1500, 640, '#ffb08a', 6); text(g, '外圈 跑得慢', 1540, 690, { size: 40, color: '#ffb08a' }); }
  });
  // 4～5 霍曼轉移與會合週期
  layer(g, win(pl, 4, 6, .6), () => {
    const s4 = since(pl, 4), d = Math.min(s4 * 30, M.T_TRANSFER + 20), aE = EP(d, Math.PI), aM = MP(d, Math.PI + M.LEAD * M.D2R);
    const [e, m] = orbits(g, t, aE, aM); const ecc = (M.A_M - M.A_E) / (M.A_M + M.A_E);
    g.strokeStyle = 'rgba(255,204,77,.5)'; g.lineWidth = 3; g.setLineDash([12, 10]); g.beginPath(); for (let i = 0; i <= 60; i++) { const [r, nu] = kepler(i / 60, ecc), a = Math.PI + nu; i ? g.lineTo(OX + Math.cos(a) * r * AU, OY - Math.sin(a) * r * AU) : g.moveTo(OX + Math.cos(a) * r * AU, OY - Math.sin(a) * r * AU); } g.stroke(); g.setLineDash([]);
    const k = clamp(d / M.T_TRANSFER), [r, nu] = kepler(k, ecc), sa = Math.PI + nu; dot(g, OX + Math.cos(sa) * r * AU, OY - Math.sin(sa) * r * AU, 8, C.yellow, 1, t);
    text(g, `第 ${Math.round(Math.min(d, M.T_TRANSFER) / 30.4)} 個月`, 1480, 260, { size: 64, align: 'center', color: C.yellow, alpha: 1 - appear(pl, 5, .5) });
    text(g, '約 9 個月（實際任務 7～9 個月）', 1480, 330, { size: 34, align: 'center', color: C.mute, alpha: clamp(s4 - 3) * (1 - appear(pl, 5, .5)) });
    if (pl.show >= 5) { const s5 = since(pl, 5), days = Math.floor(lerp(0, 780, smooth(clamp(s5 / 5)))); text(g, '出發時 火星要領先地球', 1480, 260, { size: 40, align: 'center' }); text(g, '約 44 度', 1480, 340, { size: 70, align: 'center', color: C.yellow }); text(g, `每 ${days} 天`, 1480, 520, { size: 80, align: 'center', color: '#fff' }); text(g, '才排到一次', 1480, 600, { size: 44, align: 'center', color: C.mute });
      g.strokeStyle = C.yellow; g.lineWidth = 5; g.beginPath(); g.arc(OX, OY, 120, -(Math.PI + M.LEAD * M.D2R), -Math.PI); g.stroke(); }
  });
  // 6～7 時間軸：2026 的門已經關上
  layer(g, win(pl, 6, 8, .6), () => {
    const s6 = since(pl, 6), X = y => 200 + (y - 2022) * 215; g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 4; g.beginPath(); g.moveTo(200, 600); g.lineTo(1760, 600); g.stroke();
    for (let y = 2022; y <= 2028; y++) { text(g, `${y}`, X(y + .5), 680, { size: 38, align: 'center', color: C.mute }); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 3; g.beginPath(); g.moveTo(X(y), 585); g.lineTo(X(y), 615); g.stroke(); }
    [[2022.72, ''], [2024.75, ''], [2026.85, '2026'], [2028.93, '2028']].forEach(([y, n], i) => { const a = clamp((s6 - i * .3) * 2), col = n === '2026' ? '#ff6a6a' : n === '2028' ? C.green : C.teal; if (a <= 0 || X(y) > 1800) return; g.save(); g.globalAlpha *= a; g.fillStyle = col; roundRect(g, X(y) - 30, 470, 60, 120, 10); g.fill(); g.restore(); });
    text(g, '這次沒有出發', X(2026.85), 420, { size: 48, align: 'center', color: '#ff8a8a', alpha: clamp(s6 - 1.5) }); text(g, '月球比較快', X(2026.85), 360, { size: 40, align: 'center', color: C.mute, alpha: clamp(s6 - 3) });
    text(g, '最快 2028', X(2028.93) - 60, 420, { size: 48, align: 'center', color: C.green, alpha: clamp(s6 - 5) });
    if (pl.show >= 7) { const k = smooth(clamp(since(pl, 7) / 2)); g.strokeStyle = C.yellow; g.lineWidth = 8; g.beginPath(); g.moveTo(X(2026.85), 780); g.lineTo(lerp(X(2026.85), X(2028.95), k), 780); g.stroke(); text(g, '等 26 個月', (X(2026.85) + X(2028.95)) / 2, 860, { size: 54, align: 'center', color: C.yellow, alpha: k }); }
  });
  // 8 救援要多久
  layer(g, win(pl, 8, 9, .6), () => {
    const s = since(pl, 8); mars(g, 1560, 540, 200, t); earth(g, 300, 540, 150, t);
    text(g, 'SOS', 1560, 300, { size: 80, align: 'center', color: '#ff6a6a', alpha: .6 + .4 * Math.sin(t * 6) });
    bar(g, 520, 470, 860, 36, smooth(clamp((s - 1) / 3)) * .74, '#ff9a5a', '等下一次窗口', '最多兩年多'); bar(g, 520, 640, 860, 36, smooth(clamp((s - 3) / 2)) * .26, C.yellow, '飛過去', '再 9 個月');
  });
  // 9 打電話：光也要跑好幾分鐘
  layer(g, win(pl, 9, 10, .6), () => {
    const s = since(pl, 9); earth(g, 260, 540, 110, t); mars(g, 1660, 540, 90, t); const k = (s * .35) % 2, x = k < 1 ? lerp(370, 1570, k) : lerp(1570, 370, k - 1);
    glow(g, x, 540, 60, 'rgba(120,230,255,.8)', 1); g.strokeStyle = 'rgba(120,230,255,.3)'; g.lineWidth = 3; g.setLineDash([8, 12]); g.beginPath(); g.moveTo(370, 540); g.lineTo(1570, 540); g.stroke(); g.setLineDash([]);
    text(g, '訊號來回', 960, 300, { size: 52, align: 'center' }); text(g, '6～44 分鐘', 960, 400, { size: 110, align: 'center', color: '#8fe8ff' }); text(g, '（單程 3～22 分鐘，依兩顆行星的距離）', 960, 800, { size: 36, align: 'center', color: C.mute });
  });
  // 10 只能靠自己
  layer(g, appear(pl, 10, .8), () => { marsGround(g, t, { horizon: 640, dusk: .55 }); dome(g, 960, 780, 160, { inner: gg => { gg.fillStyle = 'rgba(255,220,160,.5)'; gg.fillRect(800, 620, 320, 160); } }); glow(g, 960, 700, 300, 'rgba(255,210,150,.25)', 1); });
}
