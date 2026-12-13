// 第 5 集：超級細菌的簡化模型（網頁錄影與 Node 規劃工具共用；只用整數、加減乘除與比較，Node 與瀏覽器結果一致）
//
// 巨型培養盤（參照 Baym et al., Science 2016 的設計，示意）：
//   長方形培養盤分成 9 區，兩端沒有藥，往中間濃度一區比一區高 10 倍：0、3、30、300、3000 倍（再對稱回來）。
//   每一格代表一小群細菌（不是一隻）。細菌只能長進「空的鄰格」，所以已經長滿的地方，後來的突變株擠不出去。
//
// 基因型（簡化）：
//   r：抗藥等級（每個突變 +1）。要在第 L 區（L = 0～4）正常生長，需要 r ≥ 2L；r = 2L − 1 只能很慢地長；更低就長不了。
//      → 一個突變只多抵抗一點點；每一區需要兩個突變。
//   cost：抗藥突變常讓細菌長得比較慢（生長 × COST）；之後的「補償突變」把速度補回來。
//   mutator：DNA 校對功能壞掉，突變機率 × MUTATOR。
//
// 每一步：每格細菌隨機選一個鄰格，如果是空的，就依生長機率長過去；長過去時可能發生突變（MU_GROW）。
//         已經長好的格子裡，也有很小的機率出現突變（MU_STAY），但它四周都滿了，通常擠不出去（被困在後面）。

export const NX = 180, NY = 90;          // 格子數（橫 2：直 1，和培養盤 120 × 60 公分同比例）
export const BANDS = 9;
export const FOLD = [0, 3, 30, 300, 3000]; // 各級的濃度（倍數，論文的 TMP 設計）
export const LEVELS = [0, 1, 2, 3, 4, 3, 2, 1, 0];
export const LEVELS_JUMP = [0, 4, 4, 4, 4, 4, 4, 4, 0];   // 對照：沒有中間濃度

export const GROW = 0.5;          // 基本生長機率（每步、每次嘗試）
export const SLOW = 0.2;          // r = 2L − 1 時的生長倍率（「有點抗藥」，勉強能長）
export const COST = 0.5;          // 抗藥的代價
export const MU_GROW = 0.008;     // 長進新格子時的突變機率
export const MU_STAY = 0.0003;    // 已長好的格子，每步原地突變的機率
export const MUTATOR = 5;
export const R_MAX = 9;
export const DEFAULTS = { GROW, SLOW, COST, MU_GROW, MU_STAY, MUTATOR };

// 基因型編碼：r + 16 × cost + 32 × mutator
export const gR = g => g & 15, gCost = g => (g >> 4) & 1, gMut = g => (g >> 5) & 1;
const make = (r, c, m) => r | (c << 4) | (m << 5);

// 固定種子亂數（與前幾集相同）
export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const bandOf = x => Math.min(BANDS - 1, Math.floor(x * BANDS / NX));

/** 在第 L 區的生長倍率（0 表示長不了） */
export function growth(g, L, P = DEFAULTS) {
  const r = gR(g), need = 2 * L;
  const base = r >= need ? 1 : r === need - 1 ? P.SLOW : 0;
  return base * (gCost(g) ? P.COST : 1);
}

function mutate(g, u) {
  // u：0～1 的亂數，決定是哪一種突變
  const r = gR(g), c = gCost(g), m = gMut(g);
  if (u < 0.7) return r < R_MAX ? make(r + 1, 1, m) : g;   // 抗藥 +1（有代價）
  if (u < 0.95) return make(r, 0, m);                     // 補償突變
  return make(r, c, 1);                                   // 校對功能壞掉
}

const NB = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];

/**
 * 跑一次培養盤。回傳：
 *   birth：Int32Array，每格被細菌長進去的步數（-1 表示一直沒長到）
 *   gen0：Uint8Array，長進去時的基因型
 *   changes：[[步數, 格子, 新基因型]]（原地突變，依步數排序）
 *   parent：Int32Array，從哪一格長過來（族譜）
 *   steps：總步數；reach：第一次長進各區的步數
 */
export function plateRun({ seed = 7, steps = 1400, levels = LEVELS, params = {} } = {}) {
  const P = { ...DEFAULTS, ...params };
  const { GROW, MU_GROW, MU_STAY, MUTATOR } = P;
  const r = rng(seed);
  const N = NX * NY;
  const birth = new Int32Array(N).fill(-1);
  const gen = new Uint8Array(N), gen0 = new Uint8Array(N);
  const parent = new Int32Array(N).fill(-1);
  const level = new Uint8Array(N);
  for (let i = 0; i < N; i++) level[i] = levels[bandOf(i % NX)];
  const changes = [];
  const reach = new Array(BANDS).fill(-1);
  reach[0] = reach[BANDS - 1] = 0;
  let alive = [];
  // 從兩端放細菌
  for (let y = 0; y < NY; y++) for (const x of [0, NX - 1]) { const i = y * NX + x; birth[i] = 0; alive.push(i); }
  // 打亂順序用的固定排列（每步重新洗一次會太慢；用隨機起點輪流）
  for (let step = 1; step <= steps; step++) {
    const born = [];
    const n = alive.length, off = Math.floor(r() * n);
    for (let k = 0; k < n; k++) {
      const i = alive[(k + off) % n];
      let g = gen[i];
      // 原地突變
      if (r() < MU_STAY * (gMut(g) ? MUTATOR : 1)) {
        const ng = mutate(g, r());
        if (ng !== g) { gen[i] = g = ng; changes.push([step, i, ng]); }
      }
      // 往鄰格長
      const d = NB[Math.floor(r() * 8)];
      const x = i % NX + d[0], y = Math.floor(i / NX) + d[1];
      if (x < 0 || x >= NX || y < 0 || y >= NY) continue;
      const j = y * NX + x;
      if (birth[j] !== -1) continue;
      const p = GROW * growth(g, level[j], P);
      if (p <= 0 || r() >= p) continue;
      let child = g;
      if (r() < MU_GROW * (gMut(g) ? MUTATOR : 1)) child = mutate(g, r());
      if (growth(child, level[j], P) <= 0) continue;   // 突變得更差（不會發生，保險）
      birth[j] = step; gen[j] = gen0[j] = child; parent[j] = i;
      born.push(j);
      const b = bandOf(x);
      if (reach[b] < 0) reach[b] = step;
    }
    // 只保留還有空鄰格、或可能原地突變的格子：全部保留（原地突變需要），但新生的下一步才開始動
    for (const j of born) alive.push(j);
  }
  for (let i = 0; i < N; i++) if (birth[i] === 0) gen0[i] = 0;
  return { birth, gen0, changes, parent, steps, reach, levels };
}

/** 第 step 步時每格的基因型（未長到為 255）。cache 讓連續呼叫只套用新的原地突變 */
export function snapshot(run, step, cache) {
  const N = NX * NY;
  if (!cache.gen || step < cache.step) {
    cache.gen = new Uint8Array(N).fill(255); cache.step = -1; cache.ci = 0;
  }
  const { birth, gen0, changes } = run;
  for (let i = 0; i < N; i++) if (cache.gen[i] === 255 && birth[i] !== -1 && birth[i] <= step) cache.gen[i] = gen0[i];
  while (cache.ci < changes.length && changes[cache.ci][0] <= step) {
    const [, i, g] = changes[cache.ci++];
    cache.gen[i] = g;
  }
  cache.step = step;
  return cache.gen;
}
