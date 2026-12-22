// 場景：第五關（生物圈二號）、第六關（最少要幾個人）、收尾
import * as M from './model.mjs';
import { C, clamp, smooth, lerp, text, bg, hash, roundRect, glow, nightSky, appear, since, arrow, ease, layer, win, chart } from './kit.mjs';
import { mars, earth, marsGround, person, dome, title, count, bar, RED } from './parts.mjs';

// 生物圈二號剖面：雨林、海洋、沙漠、農田
function biomes(gg, x0, y0, w, h, t, o2 = 20.9, vines = 0) {
  const k = clamp((20.9 - o2) / 6.4), sky = gg.createLinearGradient(0, y0 - h, 0, y0); sky.addColorStop(0, `rgb(${lerp(170, 120, k)},${lerp(210, 150, k)},${lerp(240, 170, k)})`); sky.addColorStop(1, '#e8f2ff'); gg.fillStyle = sky; gg.fillRect(x0, y0 - h, w, h);
  const q = w / 4; [['#1f6b3a', '雨林'], ['#2a74b8', '海洋'], ['#d9b27a', '沙漠'], ['#6aa84f', '農田']].forEach(([col, n], i) => { gg.fillStyle = col; gg.fillRect(x0 + i * q, y0 - 90, q, 90); });
  for (let i = 0; i < 16; i++) { gg.fillStyle = `rgba(30,${110 + 50 * hash(i)},60,1)`; gg.beginPath(); gg.arc(x0 + 20 + hash(i + 1) * (q - 40), y0 - 90 - 40 * hash(i + 2), 34 + 30 * hash(i + 3), 0, 7); gg.fill(); }
  for (let i = 0; i < 6; i++) { gg.strokeStyle = 'rgba(255,255,255,.6)'; gg.lineWidth = 3; gg.beginPath(); for (let x = 0; x < q; x += 8) gg.lineTo(x0 + q + x, y0 - 70 + i * 10 + 4 * Math.sin(x * .05 + t * 2 + i)); gg.stroke(); }
  for (let i = 0; i < 10; i++) { gg.fillStyle = '#4e8a3a'; gg.fillRect(x0 + 3 * q + 20 + i * (q - 40) / 10, y0 - 120, 10, 30); }
  if (vines > 0) for (let i = 0; i < 40 * vines; i++) { gg.fillStyle = '#7a4fc9'; gg.beginPath(); gg.arc(x0 + hash(i + 50) * q, y0 - 120 - 80 * hash(i + 51), 9, 0, 7); gg.fill(); }
}

// ===== 8. 第五關：消失的氧氣 =====
const band = (g, y, h, a = 1) => { g.save(); g.globalAlpha *= a; g.fillStyle = 'rgba(12,16,28,.62)'; roundRect(g, 260, y, 1400, h, 24); g.fill(); g.restore(); };
export function biosphere(g, pl) {
  const t = pl.time; bg(g, '#16203a', '#0a0e1a');
  const X = 960, Y = 900, R = 640;
  // 1～4 走進玻璃城、循環、關門
  layer(g, 1 - appear(pl, 5, .7), () => {
    bg(g, '#f0c08c', '#d18a58'); g.fillStyle = '#b4713f'; g.fillRect(0, Y, 1920, 200);
    const cut = appear(pl, 2, .8);
    dome(g, X, Y, R, { glass: `rgba(200,230,255,${lerp(.55, .12, cut)})`, inner: gg => biomes(gg, X - R, Y, 2 * R, R, t) });
    title(g, '第五關', '密閉的小世界', (pl.show < 1 ? clamp(t * 2) : 0) * 1, t);
    if (pl.show >= 1 && pl.show < 4) for (let i = 0; i < 8; i++) { const k = clamp((since(pl, 1) - i * .3) / 3), x = lerp(80 + i * 40, X - R + 120 + i * 50, smooth(k)); person(g, x, Y, .8, i < 4 ? '#e9eef8' : '#ffd28a', 1, since(pl, 1) * 6 + i); }
    if (pl.show >= 1) band(g, 70, 75, win(pl, 1, 2)), text(g, '1991 年 9 月 26 日・美國亞利桑那州', 960, 120, { size: 50, align: 'center', alpha: win(pl, 1, 2) });
    layer(g, win(pl, 2, 3, .5), () => { ['雨林', '海洋', '沙漠', '農田'].forEach((n, i) => text(g, n, X - R + R / 4 + i * R / 2, Y - 20, { size: 42, align: 'center', shadow: true })); text(g, '生物圈二號（生物圈一號＝地球）', 960, 120, { size: 50, align: 'center' }); });
    layer(g, win(pl, 3, 4, .5), () => { const a = t * 1.2; for (let i = 0; i < 2; i++) { const s = i ? 1 : -1; arrow(g, X - 300 * s, Y - 380 - 40 * s, X + 300 * s, Y - 380 + 40 * s + 50 * Math.sin(a), i ? '#8fe8ff' : '#ffb08a', 16); } band(g, 80, 160); text(g, '植物：吸二氧化碳 → 吐氧氣', 960, 140, { size: 46, align: 'center', color: C.green }); text(g, '人：吸氧氣 → 吐二氧化碳', 960, 210, { size: 46, align: 'center', color: '#ffb08a' }); });
    layer(g, appear(pl, 4, .5), () => { const k = smooth(clamp(since(pl, 4) / .8)); g.fillStyle = '#39445a'; g.fillRect(X - R - 10, Y - 160 * k, 80, 160 * k); text(g, '門關上了', 960, 140, { size: 64, align: 'center' }); });
  });
  // 5～6 氧氣曲線與等效海拔
  layer(g, win(pl, 5, 7, .7), () => {
    const s = since(pl, 5), mo = lerp(0, 16, smooth(clamp(s / 6))), o2 = M.o2At(mo);
    const { X: cx, Y: cy } = chart(g, { x: 200, y: 260, w: 900, h: 560, x0: 0, x1: 16, y0: 13, y1: 22, xt: [0, 4, 8, 12, 16], yl: '氧氣（%）', a: 1 });
    g.strokeStyle = '#8fe8ff'; g.lineWidth = 6; g.beginPath(); for (let m = 0; m <= mo; m += .2) { m ? g.lineTo(cx(m), cy(M.o2At(m))) : g.moveTo(cx(m), cy(M.o2At(m))); } g.stroke(); glow(g, cx(mo), cy(o2), 30, 'rgba(140,230,255,.9)', 1);
    text(g, '月（1991 年 9 月起）', 650, 900, { size: 32, align: 'center', color: C.mute }); text(g, `${o2.toFixed(1)}%`, 640, 210, { size: 80, align: 'center', color: o2 < 16 ? '#ff8a8a' : '#fff' });
    const alt = M.O2_ALT(o2), H = v => 900 - v / 4500 * 620; g.fillStyle = '#5b6b8a'; g.beginPath(); g.moveTo(1250, 900); g.lineTo(1520, H(3952)); g.lineTo(1800, 900); g.fill(); g.fillStyle = '#e9f0ff'; g.beginPath(); g.moveTo(1470, H(3952) + 60); g.lineTo(1520, H(3952)); g.lineTo(1570, H(3952) + 60); g.fill();
    text(g, '玉山 3,952 公尺', 1520, H(3952) - 20, { size: 34, align: 'center', color: '#cfe0ff' }); g.strokeStyle = C.yellow; g.lineWidth = 4; g.setLineDash([12, 8]); g.beginPath(); g.moveTo(1200, H(alt)); g.lineTo(1860, H(alt)); g.stroke(); g.setLineDash([]);
    person(g, 1700, H(alt), .7, C.yellow); text(g, `像住在 ${count(Math.round(alt / 10) * 10)} 公尺`, 1530, 990, { size: 44, align: 'center', color: C.yellow });
    layer(g, appear(pl, 6, .5), () => { for (let i = 0; i < 3; i++) { const k = (t * .4 + i / 3) % 1; text(g, 'Z', 1720 + 40 * k + i * 6, H(alt) - 120 - 80 * k, { size: 40 + 20 * k, color: '#cfe0ff', alpha: 1 - k }); } });
  });
  // 7 二氧化碳的帳對不上
  layer(g, win(pl, 7, 8, .7), () => {
    const s = since(pl, 7); text(g, '少掉的氧氣 應該變成二氧化碳', 960, 200, { size: 54, align: 'center' });
    const u = smooth(clamp(s / 2)); g.fillStyle = 'rgba(255,176,138,.35)'; g.fillRect(560, 820 - 500 * u, 300, 500 * u); g.strokeStyle = '#ffb08a'; g.lineWidth = 4; g.strokeRect(560, 820 - 500 * u, 300, 500 * u); text(g, '應該增加', 710, 880, { size: 44, align: 'center', color: '#ffb08a' });
    const v = smooth(clamp((s - 1.5) / 1.5)) * .45; g.fillStyle = '#ffb08a'; g.fillRect(1060, 820 - 500 * v, 300, 500 * v); text(g, '實際量到', 1210, 880, { size: 44, align: 'center', color: '#ffb08a' });
    text(g, '？', 1210, 400, { size: 160, align: 'center', color: C.yellow, alpha: clamp(s - 3) });
  });
  // 8 凶手一：土裡的微生物
  layer(g, win(pl, 8, 9, .7), () => {
    const s = since(pl, 8); g.fillStyle = '#3b2616'; g.fillRect(0, 420, 1920, 660); g.fillStyle = '#9fd0ff'; g.fillRect(0, 0, 1920, 420);
    for (let i = 0; i < 26; i++) { const x = 100 + hash(i) * 1720, y = 520 + hash(i + 1) * 480, w = Math.sin(t * 3 + i) * 6; g.fillStyle = '#c4e86b'; g.beginPath(); g.ellipse(x, y, 26 + w, 14, hash(i + 2) * 3, 0, 7); g.fill(); g.fillStyle = '#2b1b10'; g.beginPath(); g.arc(x + 10, y - 3, 3, 0, 7); g.fill(); }
    for (let i = 0; i < 40; i++) { const k = (hash(i + 100) + t * .5) % 1, x = 100 + hash(i + 101) * 1720; glow(g, x, lerp(200, 560, k), 14, 'rgba(140,230,255,.95)', 1 - k); glow(g, x + 30, lerp(560, 200, k), 14, 'rgba(255,170,130,.95)', k); }
    band(g, 60, 200); text(g, '凶手一：土裡的微生物', 960, 130, { size: 64, align: 'center', color: C.yellow }); text(g, '大量堆肥 → 微生物日夜消耗氧氣', 960, 220, { size: 44, align: 'center', color: '#fff' });
  });
  // 9 凶手二：混凝土牆
  layer(g, win(pl, 9, 10, .7), () => {
    const s = since(pl, 9); bg(g, '#1b2236', '#0c101c'); g.fillStyle = '#8c8f96'; g.fillRect(1200, 140, 480, 860); for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(60,60,70,.3)'; g.beginPath(); g.arc(1210 + hash(i) * 460, 150 + hash(i + 1) * 840, 4 + 6 * hash(i + 2), 0, 7); g.fill(); }
    for (let i = 0; i < 36; i++) { const k = (hash(i + 200) + t * .35) % 1, y = 180 + hash(i + 201) * 780; if (k < .8) glow(g, lerp(240, 1200, k / .8), y, 16, 'rgba(255,170,130,.95)', 1); else { g.fillStyle = `rgba(245,245,240,${(k - .8) * 5})`; g.fillRect(1200 + (k - .8) * 200, y - 8, 16, 16); } }
    text(g, '凶手二：牆', 600, 300, { size: 72, color: C.yellow }); text(g, '裸露的混凝土', 600, 400, { size: 48 }); text(g, '把二氧化碳變成石頭（碳酸鈣）', 600, 480, { size: 42, color: C.mute }); text(g, '氧氣就跟著碳 一起被鎖進牆裡', 600, 600, { size: 46, color: '#ffb08a', alpha: clamp(s - 2) });
  });
  // 10～12 灌氧氣、生態失衡、外面有人守著
  layer(g, appear(pl, 10, .7), () => {
    bg(g, '#f0c08c', '#d18a58'); g.fillStyle = '#b4713f'; g.fillRect(0, Y, 1920, 200); const s10 = since(pl, 10), s11 = since(pl, 11), s12 = since(pl, 12);
    dome(g, X, Y, 560, { glass: 'rgba(200,230,255,.15)', inner: gg => biomes(gg, X - 560, Y, 1120, 560, t, 14.5 + 6.4 * (pl.show >= 10 ? smooth(clamp(s10 / 6)) : 0), pl.show >= 11 ? smooth(clamp(s11 / 3)) : 0) });
    layer(g, win(pl, 10, 11, .5), () => { g.fillStyle = '#e0e6f0'; roundRect(g, 120, 640, 120, 260, 50); g.fill(); g.strokeStyle = '#8fe8ff'; g.lineWidth = 12; g.beginPath(); g.moveTo(240, 700); g.lineTo(X - 520, 700); g.stroke(); for (let i = 0; i < 8; i++) { const k = (t * .8 + i / 8) % 1; glow(g, lerp(240, X - 520, k), 700, 16, 'rgba(140,230,255,.95)', 1); } band(g, 85, 80); text(g, '1993 年 1 月 從外面灌進氧氣', 960, 140, { size: 56, align: 'center' }); });
    layer(g, win(pl, 11, 12, .5), () => { band(g, 85, 85); text(g, '授粉昆蟲幾乎死光・螞蟻佔領・牽牛花長滿雨林', 960, 140, { size: 48, align: 'center', color: '#ffe0b0' }); for (let i = 0; i < 30; i++) { const x = X - 400 + hash(i) * 800, y = Y - 40 - hash(i + 1) * 60 + Math.sin(t * 6 + i) * 3; g.fillStyle = '#2b1b10'; g.beginPath(); g.arc(x + (t * 30 + i * 13) % 60, y, 5, 0, 7); g.fill(); } });
    layer(g, appear(pl, 12, .6), () => { for (let i = 0; i < 6; i++) person(g, 150 + i * 70, Y, .9, '#9cc3ff', 1); band(g, 80, 175); text(g, '地球：外面有一整個團隊守著', 960, 140, { size: 52, align: 'center' }); text(g, '火星：門外沒有氧氣　救援要等兩年多', 960, 220, { size: 52, align: 'center', color: '#ff9a7a', alpha: clamp(s12 - 2.5) }); });
  });
}

// ===== 9. 第六關：最少要幾個人？ =====
const TASKS = [['種糧食', '#6aa84f'], ['做氧氣', '#5fb6e8'], ['修機器', '#c9a04a'], ['看病', '#e86a8a'], ['蓋房子', '#b07ad8']];
export function settlers(g, pl) {
  const t = pl.time; bg(g, '#121a2e', '#070a12');
  title(g, '第六關', '最少要幾個人？', pl.show < 2 ? clamp(t * 2) * (1 - appear(pl, 2, .5)) : 0, t);
  layer(g, appear(pl, 2, .6) * (1 - appear(pl, 6, .7)), () => {
    let N = 40; if (pl.show >= 4) N = Math.round(lerp(40, 110, smooth(clamp(since(pl, 4) / 3)))); if (pl.show >= 5) N = Math.round(lerp(110, 60, smooth(clamp(since(pl, 5) / 2))));
    const need = M.need(N), have = M.have(N), ok = have >= need - .5;
    for (let i = 0; i < 120; i++) { const c = i % 15, r = Math.floor(i / 15); person(g, 140 + c * 46, 380 + r * 78, .45, i < N ? (ok ? '#9fe0b0' : '#ffd28a') : 'rgba(255,255,255,.08)', 1, i < N ? t * 3 + i : 0); }
    text(g, `${N} 人`, 470, 300, { size: 80, align: 'center', color: ok ? C.green : '#fff' });
    TASKS.forEach(([n, col], i) => bar(g, 1000, 300 + i * 90, 720, 34, clamp(need / 150) * (.16 + .04 * i) / .24 * .9, col, n, '', appear(pl, 2, .5) * clamp((since(pl, 2) - i * .3) * 2)));
    bar(g, 1000, 820, 720, 46, need / 150, '#ff9a5a', '每天要做的工作', `${Math.round(need)} 人份`, 1); bar(g, 1000, 930, 720, 46, have / 150, ok ? C.green : '#9cc3ff', '大家能做的工作', `${have} 人份`, 1);
    layer(g, win(pl, 3, 4, .5), () => { text(g, '一座溫室、一台機器　大家共用', 1360, 230, { size: 44, align: 'center', color: C.yellow }); });
    if (pl.show >= 4) text(g, ok ? '剛好做得完' : '工作做不完', 1360, 230, { size: 52, align: 'center', color: ok ? C.green : '#ff8a8a' });
    text(g, 'Salotti 2020（只算工時，不算基因）', 1720, 1050, { size: 30, align: 'right', color: C.mute });
  });
  layer(g, win(pl, 6, 7, .7), () => { text(g, '工時：約 110 人', 960, 380, { size: 80, align: 'center', color: C.green }); text(g, '基因多樣性：好幾萬人', 960, 560, { size: 80, align: 'center', color: C.yellow, alpha: clamp(since(pl, 6) - 1.5) }); text(g, '（另一份研究，針對飛往其他恆星的世代飛船）', 960, 650, { size: 38, align: 'center', color: C.mute, alpha: clamp(since(pl, 6) - 1.5) }); });
  layer(g, appear(pl, 7, .7), () => { for (let i = 0; i < 110; i++) { const c = i % 22, r = Math.floor(i / 22), k = clamp((since(pl, 7) - i * .02) * 3); person(g, 200 + c * 72, 360 + r * 140, .7, i % 3 ? '#e9eef8' : '#ffd28a', k); } text(g, '每一個都不能請病假', 960, 1040, { size: 50, align: 'center', color: C.yellow, alpha: clamp(since(pl, 7) - 3) }); });
}

// ===== 10. 收尾 =====
export function outro(g, pl) {
  const t = pl.time, pull = smooth(clamp(since(pl, 4) / 7)); nightSky(g, t, 1);
  layer(g, 1 - smooth(clamp(since(pl, 4) / 1.6)), () => { marsGround(g, t, { horizon: 640, dusk: .35 }); dome(g, 960, 820, 240, { inner: gg => { const s = gg.createLinearGradient(0, 580, 0, 820); s.addColorStop(0, '#7fb4ff'); s.addColorStop(1, '#d6ecff'); gg.fillStyle = s; gg.fillRect(700, 560, 520, 260); gg.fillStyle = '#3d8a4c'; gg.fillRect(700, 780, 520, 40); } });
    text(g, '不是距離', 960, 220, { size: 90, align: 'center', alpha: win(pl, 1, 2) });
    layer(g, win(pl, 3, 4, .6), () => { band(g, 180, 90); [['土裡的微生物', '#c4e86b'], ['牆裡的水泥', '#b8bcc6'], ['授粉的小蟲', '#ffd28a']].forEach(([n, col], i) => text(g, n, 520 + i * 440, 240, { size: 52, align: 'center', color: col, alpha: clamp((since(pl, 3) - i * .6) * 2) })); });
  });
  layer(g, pull, () => { const R = lerp(60, 330, pull); earth(g, 960, 540, R, t); mars(g, 1700, 200, lerp(400, 40, pull), t, { alpha: 1 - pull * .3 }); });
  if (pl.show >= 5) { const a = appear(pl, 5, .8); text(g, '下一次通往火星的門', 960, 900, { size: 56, align: 'center', alpha: a }); text(g, '2028 年底', 960, 990, { size: 72, align: 'center', color: C.yellow, alpha: a }); }
}
