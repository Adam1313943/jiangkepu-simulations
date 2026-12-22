// 場景：第二關（氣壓與沸騰）、大氣被剝走、第三關（輻射）、第四關（改造火星）
import * as M from './model.mjs';
import { C, clamp, smooth, lerp, text, bg, hash, roundRect, glow, nightSky, appear, since, arrow, dot, sunDisc, ease, layer, win, ray } from './kit.mjs';
import { mars, earth, marsGround, person, dome, cup, gauge, title, count, bar, RED } from './parts.mjs';

// 氣壓隨時間往下調：from → to（對數內插）
const logLerp = (a, b, u) => Math.exp(lerp(Math.log(a), Math.log(b), u));
const MARKS = [[M.P_EARTH, '地球海平面', '#6fa8ff'], [M.P_ARMSTRONG, '阿姆斯壯極限', C.yellow], [M.P_MARS, '火星地面', RED]];

// ===== 4. 第二關：一杯會沸騰的溫水 =====
export function boil(g, pl) {
  const t = pl.time; bg(g, '#101828', '#06080f');
  title(g, '第二關', '空氣', win(pl, 1, 2, .5), t);
  // 2 氣壓對照（地球 vs 火星）
  layer(g, win(pl, 2, 3, .6), () => {
    const u = smooth(clamp(since(pl, 2) / 1.5)); bar(g, 360, 420, 1200, 70, u, '#6fa8ff', '地球海平面', '1013 毫巴'); bar(g, 360, 680, 1200, 70, u * M.P_MARS / M.P_EARTH, RED, '火星地面', '約 6 毫巴（0.6%）');
  });
  // 3～7 一杯水＋氣壓計
  layer(g, appear(pl, 3, .6) * (1 - appear(pl, 7, .7)), () => {
    let P = M.P_EARTH; const s4 = since(pl, 4), s6 = since(pl, 6);
    if (pl.show >= 4) P = logLerp(M.P_EARTH, M.P_ARMSTRONG, smooth(clamp(s4 / 7)));
    if (pl.show >= 6) P = logLerp(M.P_ARMSTRONG, M.P_MARS, smooth(clamp(s6 / 4)));
    const bp = M.boilAt(P), water = pl.show >= 6 ? lerp(37, 2, smooth(clamp((s6 - 4.5) / 1.5))) : 37, b = clamp((water - bp + 1.5) / 4);
    gauge(g, 300, 220, 640, P, MARKS.filter((m, i) => i === 0 || (i === 1 && pl.show >= 5) || (i === 2 && pl.show >= 6)), { a: 1 });
    cup(g, 1240, 760, 1.7, t, { boil: b, level: 1 - .25 * b * clamp(s6 / 6) });
    text(g, `水溫 ${water.toFixed(0)}°C`, 1240, 880, { size: 52, align: 'center', color: '#ffd6a0' });
    text(g, `這個氣壓下 ${bp.toFixed(bp < 10 ? 1 : 0)}°C 就沸騰`, 1240, 960, { size: 40, align: 'center', color: b > .3 ? '#ff9a7a' : C.mute });
    if (pl.show === 3 || (pl.show >= 3 && pl.show < 4)) text(g, '高山上 水不到 100 度就滾了', 1240, 300, { size: 44, align: 'center', color: C.mute });
    layer(g, win(pl, 5, 6, .5), () => { text(g, '口水・淚水・肺泡表面的水分', 1240, 260, { size: 46, align: 'center', color: C.yellow }); text(g, '都會冒泡', 1240, 330, { size: 46, align: 'center', color: C.yellow }); });
    layer(g, appear(pl, 6, .5), () => text(g, '火星：再低 10 倍', 1240, 290, { size: 56, align: 'center', color: RED }));
  });
  // 7 一定要穿加壓衣
  layer(g, appear(pl, 7, .7), () => {
    marsGround(g, t, { horizon: 620 }); const x = 960, y = 900; g.save(); g.translate(x, y); g.scale(2.2, 2.2);
    g.fillStyle = '#eef1f5'; roundRect(g, -40, -150, 80, 110, 30); g.fill(); g.beginPath(); g.arc(0, -180, 38, 0, 7); g.fill(); g.fillStyle = '#c69b3b'; g.beginPath(); g.ellipse(0, -180, 26, 22, 0, 0, 7); g.fill();
    g.fillStyle = '#eef1f5'; roundRect(g, -36, -50, 28, 56, 12); g.fill(); roundRect(g, 8, -50, 28, 56, 12); g.fill(); roundRect(g, -62, -140, 24, 80, 12); g.fill(); roundRect(g, 38, -140, 24, 80, 12); g.fill(); g.fillStyle = '#b7bcc6'; roundRect(g, -30, -146, 60, 30, 8); g.fill(); g.restore();
    text(g, '出門一定要穿加壓衣', 960, 200, { size: 64, align: 'center' });
  });
}

// ===== 5. 空氣為什麼這麼少：磁場消失、太陽風剝走大氣 =====
export function strip(g, pl) {
  const t = pl.time; nightSky(g, t, .8); const X = 1180, Y = 540, R = 230;
  const old = 1 - appear(pl, 2, 1.5), field = 1 - smooth(clamp(since(pl, 2) / 3)), thin = pl.show >= 4 ? smooth(clamp(since(pl, 4) / 5)) : 0;
  glow(g, X, Y, R * lerp(1.35, 1.12, thin), `rgba(255,170,120,${lerp(.55, .25, thin)})`, 1);
  mars(g, X, Y, R, t * .5, { tex: 'mars', haze: lerp(1.4, .35, thin), thick: lerp(.14, .05, thin) });
  layer(g, old * appear(pl, 1, .8), () => { g.save(); g.beginPath(); g.arc(X, Y, R, 0, 7); g.clip(); g.fillStyle = 'rgba(40,110,200,.45)'; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(X - 120 + hash(i) * 240, Y - 100 + hash(i + 3) * 200, 60 + 40 * hash(i + 5), 24, hash(i + 7) * 3, 0, 7); g.fill(); } g.restore(); text(g, '很久以前：較厚的大氣、可能有河湖', X, 140, { size: 44, align: 'center', color: '#9cc3ff' }); });
  if (field > 0 && pl.show >= 1) layer(g, field * .8, () => { for (let i = 1; i <= 4; i++) { g.strokeStyle = 'rgba(140,200,255,.45)'; g.lineWidth = 3; g.beginPath(); g.ellipse(X - R * .9 * i * .4, Y, R * (.6 + .45 * i), R * (.45 + .3 * i), 0, 0, 7); g.stroke(); } });
  if (pl.show >= 2) text(g, '失去全球磁場', X, 140, { size: 52, align: 'center', color: '#ffb08a', alpha: win(pl, 2, 3) });
  sunDisc(g, -60, 540, 120, t, .9);
  // 太陽風
  if (pl.show >= 2) for (let i = 0; i < 60; i++) { const k = (hash(i) + t * (.35 + .25 * hash(i + 1))) % 1, y = 120 + hash(i + 2) * 840, x = lerp(80, 1920, k); const d = Math.hypot(x - X, y - Y); if (d < R * 1.05 && field < .3) continue; ray(g, x, y, 1, 0, 70, 'rgba(255,220,140,.8)', .6, 3); }
  // 被剝走的大氣
  if (pl.show >= 3) for (let i = 0; i < 70; i++) { const k = (hash(i + 300) + t * .25) % 1, a = (hash(i + 301) - .5) * 1.6, r = R * (1.02 + 1.8 * k); glow(g, X + Math.cos(a) * r + 260 * k * k, Y + Math.sin(a) * r * .8, 10, 'rgba(255,190,150,.9)', (1 - k) * lerp(1, .5, thin)); }
  layer(g, win(pl, 3, 4, .5), () => { text(g, '每秒約', 400, 420, { size: 48, align: 'center' }); text(g, '100 公克', 400, 530, { size: 96, align: 'center', color: '#ffb08a' }); text(g, 'MAVEN 探測器的量測', 400, 600, { size: 34, align: 'center', color: C.mute }); });
  title(g, '第三關', '輻射', appear(pl, 5, .5), t);
  layer(g, win(pl, 4, 5, .5), () => { const y = Math.floor(lerp(0, 40, smooth(clamp(since(pl, 4) / 5)))); text(g, `${y} 億年`, 400, 520, { size: 110, align: 'center', color: '#ffb08a' }); text(g, '（示意：時間快轉）', 400, 600, { size: 34, align: 'center', color: C.mute }); });
}

// ===== 6. 第三關：輻射 =====
export function dose(g, pl) {
  const t = pl.time; nightSky(g, t, .8);
  // 1 地球有屏障，火星沒有
  layer(g, win(pl, 1, 2, .6), () => {
    earth(g, 520, 560, 170, t); mars(g, 1400, 560, 130, t); g.strokeStyle = 'rgba(120,190,255,.55)'; g.lineWidth = 4; for (let i = 1; i <= 3; i++) { g.beginPath(); g.ellipse(520, 560, 170 + 70 * i, 150 + 45 * i, 0, 0, 7); g.stroke(); }
    for (let i = 0; i < 40; i++) { const k = (hash(i) + t * .5) % 1, a = hash(i + 1) * 6.283, side = i % 2, cx = side ? 1400 : 520, R = side ? 140 : 400, x = cx + Math.cos(a) * lerp(700, R, k), y = 560 + Math.sin(a) * lerp(600, R, k);
      if (k < .98) ray(g, x, y, -Math.cos(a), -Math.sin(a), 60, side ? '#ff7ab8' : '#ff7ab8', 1, 3); else glow(g, x, y, 30, side ? 'rgba(255,120,180,.9)' : 'rgba(140,200,255,.9)', 1); }
    text(g, '大氣＋磁場', 520, 940, { size: 46, align: 'center', color: '#9cc3ff' }); text(g, '幾乎沒有保護', 1400, 940, { size: 46, align: 'center', color: '#ffb08a' });
  });
  // 2～3 好奇號的偵測器
  layer(g, win(pl, 2, 4, .6), () => {
    const s3 = since(pl, 3); text(g, '好奇號上的輻射偵測器', 960, 200, { size: 56, align: 'center' });
    const box = (x, lbl, v, col, a) => layer(g, a, () => { g.fillStyle = 'rgba(25,32,52,.92)'; roundRect(g, x - 330, 330, 660, 420, 30); g.fill(); g.strokeStyle = col; g.lineWidth = 4; g.stroke(); text(g, lbl, x, 430, { size: 50, align: 'center', color: col }); text(g, v, x, 600, { size: 110, align: 'center' }); text(g, '毫西弗／天', x, 690, { size: 40, align: 'center', color: C.mute }); });
    box(560, '太空中飛行', (pl.show >= 3 ? 1.84 * ease(clamp(s3 / 1.5)) : 0).toFixed(2), '#ff9a5a', 1); box(1360, '火星地面', (pl.show >= 3 ? .67 * ease(clamp((s3 - 1) / 1.5)) : 0).toFixed(2), RED, appear(pl, 3, .5));
  });
  // 4 跑一次：去程 180＋住 500＋回程 180
  layer(g, win(pl, 4, 5, .6), () => {
    const s = since(pl, 4), D = 860, u = clamp(s / 7) * D; let acc = 0, x0 = 200, day = 0;
    M.MISSION.forEach(([n, d, r], i) => { const w = d / D * 1520, k = clamp((u - day) / d); g.fillStyle = i === 1 ? 'rgba(232,116,74,.25)' : 'rgba(255,154,90,.25)'; g.fillRect(x0, 640, w, 80); g.fillStyle = i === 1 ? RED : '#ff9a5a'; g.fillRect(x0, 640, w * k, 80); text(g, `${n} ${d} 天`, x0 + w / 2, 780, { size: 38, align: 'center' }); acc += k * d * r; x0 += w; day += d; });
    text(g, `${Math.round(acc)} 毫西弗`, 960, 420, { size: 140, align: 'center', color: '#ffcf8a' }); text(g, '本頻道自算：360 天 × 1.84＋500 天 × 0.67', 960, 520, { size: 36, align: 'center', color: C.mute });
  });
  // 5～6 換算成台灣
  layer(g, win(pl, 5, 7, .6), () => {
    const s = since(pl, 5), yrs = Math.floor(lerp(0, M.MISSION_TOTAL / M.TW_YEAR, ease(clamp(s / 3.5))));
    text(g, '台灣每人每年的天然輻射 約 1.6 毫西弗', 960, 200, { size: 46, align: 'center', color: C.mute });
    text(g, `≈ 在台灣生活 ${yrs} 年`, 960, 420, { size: 100, align: 'center', color: '#9fe0ff' });
    layer(g, appear(pl, 6, .5), () => { const n = Math.floor(lerp(0, 50000, ease(clamp(since(pl, 6) / 2.5)))); for (let i = 0; i < 500; i++) { if (i / 500 > n / 50000) break; const c = i % 50, r = Math.floor(i / 50); g.fillStyle = 'rgba(200,220,255,.7)'; g.fillRect(260 + c * 28, 560 + r * 34, 20, 26); } text(g, `≈ 胸部 X 光 ${count(n)} 張`, 960, 990, { size: 60, align: 'center', color: '#ffffff' }); text(g, '（一格代表 100 張）', 1660, 1040, { size: 30, align: 'right', color: C.mute }); });
  });
  // 7 住在地下
  layer(g, appear(pl, 7, .7), () => {
    const s = since(pl, 7), dig = smooth(clamp(s / 2)); marsGround(g, t, { horizon: 420, dusk: .2 });
    g.fillStyle = '#4a2418'; g.fillRect(0, 500, 1920, 580); g.fillStyle = 'rgba(255,220,160,.9)'; roundRect(g, 640, lerp(400, 720, dig), 640, 200, 100); g.fill(); g.fillStyle = 'rgba(40,40,60,.8)'; for (let i = 0; i < 5; i++) g.fillRect(720 + i * 110, lerp(460, 780, dig), 60, 60);
    for (let i = 0; i < 26; i++) { const k = (hash(i) + t * .4) % 1, a = hash(i + 2) * 2 + .6, x = 400 + hash(i + 3) * 1100; if (k < .7) ray(g, x + 300 * (k - .5), lerp(-50, 560, k / .7), .3, 1, 60, '#ff7ab8', 1, 3); else glow(g, x, 560, 20, 'rgba(255,140,190,.8)', (1 - k) * 3); }
    text(g, '用土壤擋輻射', 960, 1000, { size: 50, align: 'center', color: '#ffd6a0', alpha: clamp(s - 2) }); text(g, '真正的火星生活：比較像住在地下室', 960, 160, { size: 54, align: 'center', alpha: clamp(s - 5) });
  });
}

// ===== 7. 第四關：把火星改造成地球？ =====
export function terraform(g, pl) {
  const t = pl.time; nightSky(g, t, .8);
  // 1～2 兩極、核爆
  layer(g, 1 - appear(pl, 3, .7), () => {
    const R = 360; mars(g, 960, 560, R, t * .4, { tilt: 35 }); title(g, '第四關', '改造火星？', appear(pl, 1, .4) * (1 - clamp((since(pl, 1) - 2.6) * 2)), t);
    if (pl.show >= 1) { glow(g, 960, 560 - R * .86, 140, 'rgba(240,248,255,.9)', appear(pl, 1, .8)); text(g, '北極冰帽', 1320, 220, { size: 44, color: '#e7f3ff', alpha: appear(pl, 1, .8) }); }
    if (pl.show >= 2) { const s = since(pl, 2); for (let i = 0; i < 3; i++) { const k = (s * .5 + i / 3) % 1; glow(g, 960 + (i - 1) * 90, 560 - R * .95 - 40, 60 + 220 * k, 'rgba(255,240,200,.9)', (1 - k) * clamp(s - .5)); }
      for (let i = 0; i < 30; i++) { const k = (hash(i) + t * .3) % 1; glow(g, 960 + (hash(i + 1) - .5) * 500, 560 - R * .9 - 280 * k, 30, 'rgba(255,210,170,.6)', clamp(s - 2) * (1 - k)); }
      text(g, '「核爆火星！」', 300, 900, { size: 70, color: C.yellow, alpha: clamp(since(pl, 2) - 3.5) }); }
  });
  // 3～4 把二氧化碳一筆一筆加起來
  layer(g, win(pl, 3, 5, .7), () => {
    const s = since(pl, 3), parts = [['極地冰帽', 12], ['土壤吸附', 4], ['岩石礦物', 4]], tot = parts.reduce((a, b) => a + b[1], 0);
    let acc = 0; parts.forEach(([n, v], i) => { const k = smooth(clamp((s - 1.5 - i * 1.4) / 1)); acc += v * k; bar(g, 220, 330 + i * 170, 700, 46, k * v / tot, ['#e7f3ff', '#d7925f', '#a87b6b'][i], n, k > .9 ? '＋' : '', 1); });
    const P = M.P_MARS + acc * (M.P_TERRA - M.P_MARS) / tot; gauge(g, 1300, 220, 640, Math.max(M.P_MARS, P), [[M.P_EARTH, '地球海平面', '#6fa8ff'], [M.P_ARMSTRONG, '阿姆斯壯極限', C.yellow], [M.P_TERRA, '全部釋放 ≈ 20', C.green]], { a: 1 });
    text(g, 'Jakosky & Edwards 2018', 220, 920, { size: 34, color: C.mute }); layer(g, appear(pl, 4, .5), () => text(g, '只有阿姆斯壯極限的 1/3 左右', 620, 1000, { size: 56, align: 'center', color: C.yellow }));
  });
  // 5 土壤裡的過氯酸鹽
  layer(g, win(pl, 5, 6, .7), () => {
    marsGround(g, t, { horizon: 380 }); const s = since(pl, 5), z = smooth(clamp(s / 2)); g.save(); g.beginPath(); g.arc(1180, 660, lerp(40, 320, z), 0, 7); g.clip(); g.fillStyle = '#7a3c25'; g.fillRect(800, 300, 800, 800);
    for (let i = 0; i < 200; i++) { const x = 860 + hash(i) * 640, y = 340 + hash(i + 1) * 640, bad = i % 200 === 7 || hash(i + 9) < .03; g.fillStyle = bad ? '#fff27a' : `rgba(${150 + 80 * hash(i + 2)},${80 + 40 * hash(i + 3)},50,1)`; g.beginPath(); g.arc(x, y, bad ? 9 : 6 + 6 * hash(i + 4), 0, 7); g.fill(); } g.restore();
    g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.arc(1180, 660, lerp(40, 320, z), 0, 7); g.stroke();
    text(g, '過氯酸鹽', 480, 520, { size: 70, color: '#fff27a', alpha: z }); text(g, '約占土壤重量 0.5%', 480, 610, { size: 46, alpha: z }); text(g, '會干擾甲狀腺吸收碘', 480, 690, { size: 46, alpha: clamp(s - 2) }); text(g, '土要先清洗處理才能種菜', 480, 770, { size: 46, color: C.mute, alpha: clamp(s - 4) });
  });
  // 6～7 只能自己蓋一個小地球
  layer(g, appear(pl, 6, .7), () => {
    marsGround(g, t, { horizon: 640, dusk: .25 }); const s = since(pl, 7), k = smooth(clamp(s / 2.5));
    dome(g, 960, 820, lerp(60, 420, pl.show >= 7 ? k : 0), { inner: gg => { const sky = gg.createLinearGradient(0, 400, 0, 820); sky.addColorStop(0, '#7fb4ff'); sky.addColorStop(1, '#cfe6ff'); gg.fillStyle = sky; gg.fillRect(500, 380, 920, 440); gg.fillStyle = '#3d8a4c'; gg.fillRect(500, 740, 920, 80); for (let i = 0; i < 18; i++) { gg.fillStyle = '#2f7a3f'; gg.beginPath(); gg.arc(560 + i * 50, 740, 26 + 10 * hash(i), 0, 7); gg.fill(); } } });
    text(g, '自己蓋一個小小的地球', 960, 200, { size: 64, align: 'center', alpha: clamp(s * 2) });
  });
}
