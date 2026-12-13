// 第 8 集「金字塔」模型層：亂數、工程量吞吐、緲子取樣、星點。
// 數字只求「示意正確」（量級、趨勢對），非精確工程值。

export function rng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}

// --- 工程量（大金字塔）---
export const BLOCKS = 2_300_000;      // 約 230 萬塊
export const YEARS = 20;              // 約 20 年
export const AVG_TON = 2.5;           // 平均每塊約 2.5 噸
export function throughput(workDays = 365, hoursPerDay = 10) {
  const perDay = BLOCKS / (YEARS * workDays);
  const perHour = perDay / hoursPerDay;
  const minPerBlock = 60 / perHour;
  return { perDay, perHour, minPerBlock };
}

// --- 精準度 ---
export const EDGE_M = 230;            // 邊長約 230 公尺
export const ERR_DEG = 0.06;          // 對正北誤差約 0.06 度（~3.4 分角）
export function endOffsetCm(edge = EDGE_M, errDeg = ERR_DEG) {
  return Math.tan(errDeg * Math.PI / 180) * edge * 100;  // 邊末端偏移（公分）
}

// --- 濕沙摩擦 U 形曲線（示意）：乾沙高、約 5% 最低、過多又回升 ---
export function frictionCurve(waterPct) {
  const w = Math.max(0, waterPct);
  const u = 0.55 - 0.9 * w / 100 + 9.5 * Math.pow(w / 100 - 0.05, 2);
  return Math.max(0.28, Math.min(0.62, u));
}

// --- 緲子取樣：一束從天而降的軌跡，標記是否穿過空洞 ---
export function muonTracks(n, seed) {
  const r = rng(seed);
  return Array.from({ length: n }, () => {
    const x = r(); const ang = (r() - 0.5) * 0.5;   // 入射角小幅散開
    return { x, ang, phase: r() };
  });
}

// --- 星點（背景用）---
export function starField(n, seed) {
  const r = rng(seed);
  return Array.from({ length: n }, () => ({ x: r(), y: r(), m: 0.3 + r() * 0.7, tw: r() * 6.28 }));
}
