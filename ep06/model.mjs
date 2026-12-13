// 第 6 集：基因剪輯（CRISPR）示意模型（網頁錄影與 Node 驗證共用；只用整數與加減乘除比較，兩邊結果一致）
//
// 三個模擬：
//   A 地址長度 vs 碰巧相同的位置數：DNA 四種字母，地址每多一個字母，碰巧相同的位置少 4 倍。
//     另外延伸到「脫靶」：和地址差 1、2、3 個字母的位置，一排比一排多。
//   B PAM 搜尋：Cas9 先找記號（N 後面接 GG），約每 16 個位置一個；找到才展開比對；比對從記號端開始，錯一個就停。
//   C 切口修補：細胞修補時隨機多出或少掉幾個字母；不是 3 的倍數就讓後面全部錯位（frameshift），基因失去作用。

export const BASES = ['A', 'T', 'C', 'G'];
export const GENOME = 3e9;          // 人類單套基因體字母數（概數）
export const DSTRAND = 2 * GENOME;  // 雙股 → ×2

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

// 產生隨機 DNA：Uint8Array，每格 0～3
export function randomDNA(n, seed = 1) {
  const r = rng(seed), a = new Uint8Array(n);
  for (let i = 0; i < n; i++) a[i] = (r() * 4) | 0;
  return a;
}

// ===== 模擬 A：地址長度 vs 碰巧相同 =====
// 期望：長度 k 的地址，在雙股基因體（長度 L）裡碰巧完全相同的位置數 ≈ L / 4^k
export const expectedMatches = (k, L = DSTRAND) => L / 4 ** k;

// 實際計數：對 dna 的每個起點，數出和 target 一致的「前綴長度」；
// 回傳 hist[0..T]，hist[j] = 有幾個起點剛好前 j 個字母一致（第 j+1 個不一致或到結尾）
export function matchLenHist(dna, target) {
  const T = target.length, hist = new Int32Array(T + 1);
  const end = dna.length - T;
  for (let i = 0; i <= end; i++) {
    let j = 0;
    while (j < T && dna[i + j] === target[j]) j++;
    hist[j]++;
  }
  return hist;
}
// 由 hist 得到「前 k 個字母碰巧相同」的位置數 = sum(hist[k..])
export function countPrefix(hist, k) {
  let s = 0;
  for (let j = k; j < hist.length; j++) s += hist[j];
  return s;
}

// 脫靶：和長度 n 的地址「剛好差 d 個字母」的位置，期望數 ≈ C(n,d)·3^d / 4^n · L
export function comb(n, d) {
  if (d < 0 || d > n) return 0;
  let c = 1;
  for (let i = 0; i < d; i++) c = c * (n - i) / (i + 1);
  return Math.round(c);
}
export const expectedMismatch = (n, d, L = DSTRAND) => comb(n, d) * 3 ** d / 4 ** n * L;

// 脫靶再加兩道關卡：旁邊要有 PAM（機率 1/16），且差異不能落在靠 PAM 的「種子區」前 seed 個字母
//   能通過的，只有差異全部落在遠端 (n-seed) 個字母的情形
export const PAM_PROB = 1 / 16, SEED = 8;
export function expectedMismatchAfterFilter(n, d, L = DSTRAND, seed = SEED) {
  const distal = n - seed;
  return comb(distal, d) * 3 ** d / 4 ** n * L * PAM_PROB;
}

// ===== 模擬 B：PAM 搜尋與種子區比對 =====
// PAM = N G G（這裡用索引 3 代表 G）。回傳 dna 上所有「i 之後兩格是 GG」的位置（代表此處可展開比對）
export function pamSites(dna, start = 0, end = dna.length) {
  const sites = [];
  for (let i = start; i < end - 2; i++) if (dna[i + 1] === 3 && dna[i + 2] === 3) sites.push(i);
  return sites;
}
// 種子區比對：從 PAM 端（protospacer 的第 1 個字母）往外比，回傳第一個錯配的位置（T 表示全對）
export function compareFromSeed(window, target) {
  const T = target.length;
  for (let j = 0; j < T; j++) if (window[j] !== target[j]) return j;
  return T;
}

// ===== 模擬 C：切口修補與閱讀框 =====
// 每個細胞：以 perfect 機率完美修復（d=0，不失去作用）；否則隨機 indel 大小 d≥1。
//   indel 不是 3 的倍數 → frameshift → 基因失去作用。
// indel 大小分布：幾何衰減，但刻意保留較多 3 的倍數（真實中 3 bp 缺失常見），使整體失效率≈2/3。
const INDEL_W = [[1, 26], [2, 22], [3, 16], [4, 12], [5, 9], [6, 9], [7, 3], [8, 3]]; // [d, 權重]
const PERFECT = 0.12;   // 完美修復（不失去作用）的比例
export function repairCells(N = 1000, seed = 6) {
  const r = rng(seed);
  const tot = INDEL_W.reduce((s, w) => s + w[1], 0);
  const cells = [];
  let ko = 0;
  for (let i = 0; i < N; i++) {
    let d = 0, frameshift = false;
    if (r() >= PERFECT) {
      let x = r() * tot;
      for (const [dd, w] of INDEL_W) { if ((x -= w) < 0) { d = dd; break; } }
      frameshift = d % 3 !== 0;
    }
    if (frameshift) ko++;
    cells.push({ d, frameshift, ins: r() < 0.5 });
  }
  return { cells, knockout: ko, frac: ko / N };
}
