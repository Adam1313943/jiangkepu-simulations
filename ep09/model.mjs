// 第 9 集「宇宙生命」模型層：亂數、星點、俯視銀河點、德雷克方程式、蒙地卡羅。
// 數字只求「示意正確」（量級、趨勢對），非精確天文值。

export function rng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}

// --- 星點（背景用）---
export function starField(n, seed) {
  const r = rng(seed);
  return Array.from({ length: n }, () => ({ x: r(), y: r(), m: 0.3 + r() * 0.7, tw: r() * 6.28 }));
}

// --- 俯視銀河點（雙旋臂 + 中央核球）---
export function galaxyField(n, seed) {
  const r = rng(seed);
  return Array.from({ length: n }, () => {
    const arm = Math.floor(r() * 2);
    const rad = Math.pow(r(), 0.62);                 // 往中心密
    const ang = arm * Math.PI + rad * 3.1 + (r() - 0.5) * 0.5;
    const m = 0.22 + r() * 0.78;
    return { rad, ang, m, tw: r() * 6.28, seed: r() };
  });
}

// --- 德雷克方程式因子（示意；樂觀代入）---
export const DRAKE = [
  { k: 'R*', label: '恆星誕生率', val: 1.5 },
  { k: 'fp', label: '有行星',     val: 1.0 },
  { k: 'ne', label: '宜居行星',   val: 0.2 },
  { k: 'fl', label: '長出生命',   val: 1.0 },
  { k: 'fi', label: '演化出智慧', val: 0.1 },
  { k: 'fc', label: '會發訊號',   val: 0.1 },
  { k: 'L',  label: '文明壽命',   val: 1e6 },
];
export function drakeN(L = 1e6) { return 1.5 * 1.0 * 0.2 * 1.0 * 0.1 * 0.1 * L; } // = 0.003·L

// --- 蒙地卡羅：L 對數均勻 [1e2,1e9]，其餘因子帶不確定 → N 的 log10 直方圖 ---
export function monteHistogram(seed = 909, samples = 4000, lo = -1, hi = 7, bins = 30) {
  const r = rng(seed);
  const counts = new Array(bins).fill(0);
  for (let i = 0; i < samples; i++) {
    const L = Math.pow(10, 2 + r() * 7);                       // 1e2..1e9 年
    const ne = 0.05 + r() * 0.35;
    const fl = Math.pow(10, -2 + r() * 2);
    const fi = Math.pow(10, -2 + r() * 2);
    const fc = 0.01 + r() * 0.2;
    const N = 1.5 * 1.0 * ne * fl * fi * fc * L;
    const gx = Math.log10(Math.max(1e-3, N));
    let b = Math.floor((gx - lo) / (hi - lo) * bins);
    b = Math.max(0, Math.min(bins - 1, b));
    counts[b]++;
  }
  const max = Math.max(...counts);
  return { counts, lo, hi, bins, max };
}

// --- 凌日光變曲線（示意）：行星相位 phase∈[0,1]，過星面時變暗 ---
export function transitBrightness(phase) {
  const c = 0.5, w = 0.11;                         // 中心、半寬
  const d = Math.abs(((phase % 1) + 1) % 1 - c);
  if (d > w) return 1.0;
  const u = d / w;                                  // 0 中央、1 邊緣
  return 1.0 - 0.025 * Math.sqrt(1 - u * u);        // U 形淺凹（深度~2.5%）
}

// --- 大過濾器階段（示意存活比例）---
export const FILTER_STAGES = [
  { label: '死物質', keep: 1.0 },
  { label: '長出生命', keep: 0.5 },
  { label: '複雜細胞', keep: 0.08 },
  { label: '智慧', keep: 0.03 },
  { label: '跨星文明', keep: 0.008 },
];
