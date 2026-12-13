// 第 3 集：癌細胞與 T 細胞的示意模型（不是真實人體的參數）
//
// 組織是一片六角格子，每一格是一顆細胞：空、正常細胞、癌細胞。
// 癌細胞表面有一組「名牌」（新抗原，編號 0～63）；分裂時，每個名牌有小機率弄丟。
// T 細胞在組織裡移動，每一個只認得一種名牌；碰到帶有這個名牌的癌細胞，就把它消滅。
//
// 決定性：只用加減乘除、Math.sqrt、Math.floor 與 Math.imul 亂數，
// 瀏覽器（錄影）和 Node（統計）算出的結果逐位相同。

export function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
}

export const EMPTY = 0, NORMAL = 1, CANCER = 2;
export const TAGS = 64;                 // 名牌的種類上限
const ROW = Math.sqrt(3) / 2;           // 六角格子的列距

export const DEFAULTS = {
  seed: 1,
  W: 96, H: 54,                         // 組織大小（細胞直徑 = 1）
  dt: 0.1,                              // 每一步的時間（示意單位）
  normal: true,                         // 先鋪滿正常細胞
  normalDiv: 14,                        // 正常細胞補空位的週期
  tumor: null,                          // { cx, cy, r } 一開始的腫瘤（圓形）
  seeds: null,                          // [[x, y], …] 一開始的零星癌細胞
  tumorTags: null,                      // 癌細胞帶的名牌編號（預設 0～K−1）
  K: 34,
  cancerDiv: [7, 11],                   // 癌細胞分裂週期（範圍內隨機）
  pLoss: 0.02,                          // 分裂時每個名牌弄丟的機率
  pHide: 0,                             // 分裂時把整排名牌收起來的機率（罕見）
  // T 細胞
  natural: 0,                           // 自然產生的速度（每單位時間，每種名牌）
  naturalTags: null,                    // 自然 T 細胞認得的名牌（預設同 tumorTags）
  vaccine: null,                        // { tags: [...], at, ramp, rate } 疫苗：at 之後 ramp 時間內逐漸增加到 rate
  brake: false,                         // 癌細胞踩煞車：T 細胞消滅 exhaustAfter 顆後就累了
  exhaustAfter: 2,
  tSpeed: 2.2,                          // T 細胞移動速度
  tLife: [45, 75],
  prolif: 0.35,                         // 每消滅一顆，複製一個自己的機率
  tCap: 900,
  ops: [],                              // [{ t, op: 'cut', keep, cx, cy, r }] 手術：移除圓內的癌細胞，只留 keep 顆
};

export function createWorld(opts = {}) {
  const o = { ...DEFAULTS, ...opts };
  const r = rng(o.seed);
  const rows = Math.floor(o.H / ROW), cols = o.W;
  const N = rows * cols;
  const w = {
    o, r, rows, cols, N, t: 0, tick: 0,
    x: new Float64Array(N), y: new Float64Array(N),
    nb: new Int32Array(N * 6).fill(-1),
    type: new Uint8Array(N), prevType: new Uint8Array(N),
    tags: new Uint8Array(N * TAGS), hidden: new Uint8Array(N),
    nextDiv: new Float64Array(N), bornAt: new Float64Array(N).fill(-1e9), diedAt: new Float64Array(N).fill(-1e9),
    killedBy: new Int32Array(N).fill(-1),
    T: [],                              // T 細胞
    tId: 0,
    influx: new Float64Array(TAGS),     // 尚未產生的 T 細胞（小數累積）
    counts: [],                         // [t, 癌細胞數, T 細胞數]，每 1 單位時間記一次
    kills: 0,
    opsDone: 0,
  };
  for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
    const k = i * cols + j;
    w.x[k] = j + 0.5 + (i % 2) * 0.5;
    w.y[k] = i * ROW + 0.5;
    const odd = i % 2;
    const cand = [[i, j - 1], [i, j + 1], [i - 1, j - 1 + odd], [i - 1, j + odd], [i + 1, j - 1 + odd], [i + 1, j + odd]];
    cand.forEach(([a, b], q) => { if (a >= 0 && a < rows && b >= 0 && b < cols) w.nb[k * 6 + q] = a * cols + b; });
  }
  const tumorTags = o.tumorTags ?? Array.from({ length: o.K }, (_, i) => i);
  w.tumorTags = tumorTags;
  const makeCancer = k => {
    w.type[k] = CANCER;
    for (const g of tumorTags) w.tags[k * TAGS + g] = 1;
    w.nextDiv[k] = r() * o.cancerDiv[1];
  };
  for (let k = 0; k < N; k++) {
    if (o.normal) { w.type[k] = NORMAL; w.nextDiv[k] = r() * o.normalDiv; }
    if (o.tumor) {
      const dx = w.x[k] - o.tumor.cx, dy = w.y[k] - o.tumor.cy;
      if (dx * dx + dy * dy <= o.tumor.r * o.tumor.r) makeCancer(k);
    }
  }
  for (const [sx, sy] of o.seeds ?? []) makeCancer(siteAt(w, sx, sy));
  w.prevType.set(w.type);
  return w;
}

// 離 (x, y) 最近的格子
export function siteAt(w, x, y) {
  let i = Math.round((y - 0.5) / ROW);
  i = Math.min(w.rows - 1, Math.max(0, i));
  let j = Math.round(x - 0.5 - (i % 2) * 0.5);
  j = Math.min(w.cols - 1, Math.max(0, j));
  return i * w.cols + j;
}

function cancerCount(w) {
  let n = 0;
  for (let k = 0; k < w.N; k++) if (w.type[k] === CANCER) n++;
  return n;
}

// 單位向量（拒絕取樣，不用三角函數）
function randDir(r) {
  for (;;) {
    const a = r() * 2 - 1, b = r() * 2 - 1, d = a * a + b * b;
    if (d > 0.01 && d <= 1) { const s = Math.sqrt(d); return [a / s, b / s]; }
  }
}

function spawnT(w, tag, x, y) {
  const o = w.o, r = w.r;
  if (w.T.length >= o.tCap) return null;
  if (x === undefined) {
    // 從組織邊緣（血管）進來
    const side = Math.floor(r() * 4), u = r();
    x = side === 0 ? 0.2 : side === 1 ? o.W - 0.2 : u * o.W;
    y = side === 2 ? 0.2 : side === 3 ? o.H - 0.2 : u * o.H;
  }
  const [dx, dy] = randDir(r);
  const c = { id: w.tId++, tag, x, y, px: x, py: y, dx, dy, born: w.t, life: o.tLife[0] + r() * (o.tLife[1] - o.tLife[0]),
    kills: 0, busy: 0, tired: -1, target: -1, dead: -1, aim: null };
  w.T.push(c);
  return c;
}

// 粗格子：每 4×4 單位統計癌細胞數，T 細胞往癌細胞多的方向走
const COARSE = 4;
function coarseField(w) {
  const gw = Math.ceil(w.o.W / COARSE), gh = Math.ceil(w.o.H / COARSE);
  const f = new Float64Array(gw * gh);
  for (let k = 0; k < w.N; k++) if (w.type[k] === CANCER) f[Math.floor(w.y[k] / COARSE) * gw + Math.floor(w.x[k] / COARSE)]++;
  return { f, gw, gh };
}

export function step(w) {
  const o = w.o, r = w.r, dt = o.dt;
  const t = w.t;
  w.prevType.set(w.type);

  // 手術
  while (w.opsDone < o.ops.length && o.ops[w.opsDone].t <= t) {
    const op = o.ops[w.opsDone++];
    if (op.op === 'spawnT') {
      // 指定位置放一個 T 細胞（特寫鏡頭用）；aim：先朝這個點走
      const c = spawnT(w, op.tag, op.x, op.y);
      if (c) { if (op.dir) { c.dx = op.dir[0]; c.dy = op.dir[1]; } c.aim = op.aim ?? null; if (op.life) c.life = op.life; }
    }
    if (op.op === 'cut') {
      const inside = [];
      for (let k = 0; k < w.N; k++) {
        const dx = w.x[k] - op.cx, dy = w.y[k] - op.cy;
        if (dx * dx + dy * dy <= op.r * op.r && w.type[k] !== EMPTY) inside.push(k);
      }
      const cancers = inside.filter(k => w.type[k] === CANCER);
      const keep = new Set();
      // 留下的幾顆：盡量分散（每次挑離已留下的最遠的一顆，第一顆隨機）
      if (cancers.length && op.keep > 0) {
        keep.add(cancers[Math.floor(r() * cancers.length)]);
        while (keep.size < Math.min(op.keep, cancers.length)) {
          let best = -1, bd = -1;
          for (const k of cancers) {
            if (keep.has(k)) continue;
            let dmin = Infinity;
            for (const q of keep) { const dx = w.x[k] - w.x[q], dy = w.y[k] - w.y[q]; dmin = Math.min(dmin, dx * dx + dy * dy); }
            const score = dmin * (0.6 + 0.8 * r());
            if (score > bd) { bd = score; best = k; }
          }
          keep.add(best);
        }
      }
      for (const k of inside) {
        if (keep.has(k)) continue;
        w.type[k] = EMPTY; w.diedAt[k] = t; w.killedBy[k] = -2;
        w.nextDiv[k] = 0;
      }
    }
  }

  // 細胞分裂（依格子編號順序，新生的細胞下次分裂時間在未來，不會在同一步重複處理）
  for (let k = 0; k < w.N; k++) {
    const ty = w.type[k];
    if (ty === EMPTY || w.nextDiv[k] > t) continue;
    if (ty === CANCER) {
      // 找鄰居：優先空格，其次擠掉正常細胞
      let pick = -1, nEmpty = 0, nNormal = 0;
      for (let q = 0; q < 6; q++) { const m = w.nb[k * 6 + q]; if (m < 0) continue; if (w.type[m] === EMPTY) nEmpty++; else if (w.type[m] === NORMAL) nNormal++; }
      const want = nEmpty ? EMPTY : nNormal ? NORMAL : -1;
      if (want >= 0) {
        let idx = Math.floor(r() * (want === EMPTY ? nEmpty : nNormal));
        for (let q = 0; q < 6; q++) { const m = w.nb[k * 6 + q]; if (m >= 0 && w.type[m] === want && idx-- === 0) { pick = m; break; } }
      }
      if (pick < 0) { w.nextDiv[k] = t + 1 + r() * 2; continue; }
      if (w.type[pick] === NORMAL) w.diedAt[pick] = t;
      w.type[pick] = CANCER; w.bornAt[pick] = t; w.killedBy[pick] = -1;
      const hide = w.hidden[k] || (o.pHide > 0 && r() < o.pHide);
      w.hidden[pick] = hide ? 1 : 0;
      for (let g = 0; g < TAGS; g++) {
        const has = w.tags[k * TAGS + g];
        w.tags[pick * TAGS + g] = has && !(r() < o.pLoss) ? 1 : 0;
      }
      const per = () => o.cancerDiv[0] + r() * (o.cancerDiv[1] - o.cancerDiv[0]);
      w.nextDiv[k] = t + per();
      w.nextDiv[pick] = t + per();
    } else {
      // 正常細胞：只補旁邊的空位
      let nEmpty = 0, pick = -1;
      for (let q = 0; q < 6; q++) { const m = w.nb[k * 6 + q]; if (m >= 0 && w.type[m] === EMPTY && w.diedAt[m] < t - 3) nEmpty++; }
      if (nEmpty) {
        let idx = Math.floor(r() * nEmpty);
        for (let q = 0; q < 6; q++) { const m = w.nb[k * 6 + q]; if (m >= 0 && w.type[m] === EMPTY && w.diedAt[m] < t - 3 && idx-- === 0) { pick = m; break; } }
        w.type[pick] = NORMAL; w.bornAt[pick] = t; w.nextDiv[pick] = t + o.normalDiv * (0.5 + r());
        for (let g = 0; g < TAGS; g++) w.tags[pick * TAGS + g] = 0;
        w.hidden[pick] = 0;
      }
      w.nextDiv[k] = t + o.normalDiv * (0.5 + r());
    }
  }

  // T 細胞：產生
  const natTags = o.naturalTags ?? w.tumorTags;
  if (o.natural > 0) for (const g of natTags) {
    w.influx[g] += o.natural * dt;
    while (w.influx[g] >= 1) { w.influx[g] -= 1; spawnT(w, g); }
  }
  if (o.vaccine && t >= o.vaccine.at) {
    const v = o.vaccine;
    const u = v.ramp > 0 ? Math.min(1, (t - v.at) / v.ramp) : 1;
    for (const g of v.tags) {
      w.influx[g] += v.rate * u * dt;
      while (w.influx[g] >= 1) { w.influx[g] -= 1; spawnT(w, g); }
    }
  }

  // T 細胞：移動與攻擊
  const { f, gw, gh } = coarseField(w);
  const born = [];
  for (const c of w.T) {
    c.px = c.x; c.py = c.y;
    if (c.dead >= 0) continue;
    if (t - c.born > c.life || (c.tired >= 0 && t - c.tired > 8)) { c.dead = t; continue; }
    if (c.tired >= 0) continue;                  // 累了：停下來不動
    if (c.busy > t) continue;                    // 正在攻擊
    // 方向：慣性 + 隨機 + 往癌細胞多的粗格子
    const [nx, ny] = randDir(r);
    let ax = c.dx * 1.0 + nx * 0.55, ay = c.dy * 1.0 + ny * 0.55;
    const ci = Math.floor(c.x / COARSE), cj = Math.floor(c.y / COARSE);
    let gx = 0, gy = 0;
    for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) {
      const ii = ci + a, jj = cj + b;
      if (ii < 0 || jj < 0 || ii >= gw || jj >= gh || (a === 0 && b === 0)) continue;
      const v = f[jj * gw + ii];
      if (!v) continue;
      const d = Math.sqrt(a * a + b * b);
      gx += v * a / (d * d); gy += v * b / (d * d);
    }
    const gl = Math.sqrt(gx * gx + gy * gy);
    if (c.aim) {
      const ex = c.aim[0] - c.x, ey = c.aim[1] - c.y, el = Math.sqrt(ex * ex + ey * ey);
      if (el < 0.3) c.aim = null;
      else { ax = c.dx * 0.6 + nx * 0.08 + 1.4 * ex / el; ay = c.dy * 0.6 + ny * 0.08 + 1.4 * ey / el; }
    } else if (gl > 0) { ax += 0.5 * gx / gl; ay += 0.5 * gy / gl; }
    const al = Math.sqrt(ax * ax + ay * ay) || 1;
    c.dx = ax / al; c.dy = ay / al;
    c.x += c.dx * o.tSpeed * dt; c.y += c.dy * o.tSpeed * dt;
    // 碰到邊界就反彈
    if (c.x < 0.2) { c.x = 0.2; c.dx = Math.abs(c.dx); } if (c.x > o.W - 0.2) { c.x = o.W - 0.2; c.dx = -Math.abs(c.dx); }
    if (c.y < 0.2) { c.y = 0.2; c.dy = Math.abs(c.dy); } if (c.y > o.H - 0.2) { c.y = o.H - 0.2; c.dy = -Math.abs(c.dy); }
    // 檢查碰到的細胞
    const s = siteAt(w, c.x, c.y);
    for (let q = -1; q < 6; q++) {
      const m = q < 0 ? s : w.nb[s * 6 + q];
      if (m < 0 || w.type[m] !== CANCER) continue;
      const dx = w.x[m] - c.x, dy = w.y[m] - c.y;
      if (dx * dx + dy * dy > 0.8 * 0.8) continue;
      if (w.hidden[m] || !w.tags[m * TAGS + c.tag]) continue;   // 認不出來
      // 消滅
      w.type[m] = EMPTY; w.diedAt[m] = t; w.killedBy[m] = c.id; w.nextDiv[m] = 0;
      w.kills++;
      c.kills++; c.busy = t + 0.8; c.target = m;
      if (r() < o.prolif) born.push([c.tag, c.x, c.y]);
      if (o.brake && c.kills >= o.exhaustAfter) c.tired = t;
      break;
    }
  }
  for (const [g, x, y] of born) spawnT(w, g, x, y);
  // 移除死掉一段時間的 T 細胞（保留 2 單位時間做淡出）
  if (w.tick % 10 === 0) w.T = w.T.filter(c => c.dead < 0 || t - c.dead < 2);

  w.t = t + dt; w.tick++;
  if (w.tick % Math.round(1 / dt) === 0) w.counts.push([w.t, cancerCount(w), w.T.filter(c => c.dead < 0).length]);
}

// 跑到時間 tEnd；onTick(w) 回傳 true 時提早停止
export function run(w, tEnd, onTick) {
  while (w.t < tEnd - 1e-9) { step(w); if (onTick && onTick(w)) break; }
  return w;
}

export { cancerCount };

// 免疫逃脫實驗的設定（影片 Take E 與統計 tools/ep03_stats.mjs 共用）：
// 疫苗教 T 細胞認 n 種名牌；只教 1 種時每種的 T 細胞多一些，教很多種時總數較多但分散到各種
export function escapeOpts(seed, n) {
  const tags = Array.from({ length: n }, (_, i) => i);
  return { seed, tumor: { cx: 48, cy: 27, r: 8 }, pLoss: 0.01, tCap: 600,
    vaccine: { tags, at: 5, ramp: 20, rate: n === 1 ? 4 : 16 / n } };
}
