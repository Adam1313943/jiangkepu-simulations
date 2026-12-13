// 第 4 集：瘦瘦針的簡化模型（網頁錄影與 Node 規劃工具共用，只用加減乘除與 Math.exp／Math.log）
//
// 1. 天然 GLP-1：飯後釋放，被 DPP-4 酵素分解，半衰期約 2 分鐘（一階衰減）。
// 2. 藥物濃度（semaglutide 皮下注射，一週一針）：一室模型＋一階吸收
//      半衰期約 165 小時（≈ 6.9 天）；吸收速率讓濃度在注射後約 2 天到最高（仿單：1～3 天）。
//      加量：0.25 mg（第 1～4 週）→ 0.5 → 1 → 1.7 → 第 17 週起 2.4 mg（仿單 Table 1）。
//      濃度以「2.4 mg 穩定後的平均濃度」為 1。
// 3. 體重（能量平衡，以 100 公斤的人為例，示意）：
//      dW/dt = (攝取 − 消耗) / ρ
//      攝取 = 原本 − 藥物壓低的食慾 D(t) ＋ 身體反抗的食慾 α ×（W0 − W）    α ≈ 100 大卡／天／公斤（Polidori 2016）
//      消耗 = 原本 − γ ×（W0 − W）                                         γ ≈ 22 大卡／天／公斤（Hall 的經驗法則）
//      ρ ≈ 7,000 大卡／公斤（減掉的重量含脂肪與部分非脂肪組織）
//      D(t) = DMAX × 前 7 天的平均藥物濃度；DMAX 校準成「2.4 mg 持續用藥的平台 ≈ −15%」（STEP 1 的平均）。
//    這個模型只有一個時間常數，停藥後會回到原本體重；真實試驗（STEP 1 延伸研究）停藥一年回升約 2/3。
//    影片裡模型只用來說明機制，幅度用試驗數字另外呈現。

export const GLP1_HALF_MIN = 2;            // 天然 GLP-1 半衰期（分鐘）
export const HALF_DAYS = 165 / 24;         // semaglutide 半衰期（天）
export const KE = Math.log(2) / HALF_DAYS; // 排除速率（每天）
export const KA = 1.5;                     // 吸收速率（每天）：約 2 天達到最高濃度
export const DOSES = [[0, 0.25], [4, 0.5], [8, 1], [12, 1.7], [16, 2.4]];   // [從第幾週開始, mg]
export const W0 = 100;
export const ALPHA = 100, GAMMA = 22, RHO = 7000;
export const TARGET = -0.15;               // 持續用藥的平台（相對原本體重）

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

/** 第 week 週的劑量（mg）；stopWeek 之後為 0；fixedMg 有值時每週都打同樣劑量（不加量） */
export function doseAt(week, stopWeek = Infinity, fixedMg = 0) {
  if (week >= stopWeek) return 0;
  if (fixedMg) return fixedMg;
  let d = 0;
  for (const [w, mg] of DOSES) if (week >= w) d = mg;
  return d;
}

// 單次注射 1 mg 在注射後 t 天的濃度（未正規化）
function unit(t) {
  if (t < 0) return 0;
  return KA / (KA - KE) * (Math.exp(-KE * t) - Math.exp(-KA * t));
}
// 2.4 mg 每週一針、穩定後的平均濃度 = 劑量 /（KE × 7）（一室模型的穩態平均）
const CSS = 2.4 / (KE * 7);

/** 第 day 天的藥物濃度（2.4 mg 穩定後的平均 = 1）；每 7 天打一針，從第 0 天開始 */
export function conc(day, stopWeek = Infinity, doseScale = 1, fixedMg = 0) {
  let c = 0;
  for (let k = 0; k * 7 <= day; k++) {
    const mg = doseAt(k, stopWeek, fixedMg) * doseScale;
    if (mg) c += mg * unit(day - k * 7);
  }
  return c / CSS;
}

// DMAX：平台 = −DMAX /（α＋γ）= TARGET × W0
export const DMAX = -TARGET * W0 * (ALPHA + GAMMA);

/**
 * 體重模擬（每天一步，簡單尤拉法），回傳逐日資料。
 * opts：{ days, stopWeek, doseScale }
 * 每天：{ day, c（濃度）, W（公斤）, D（藥物壓低的食慾，大卡／天）, back（身體反抗：α＋γ 乘上減掉的公斤）, gap（能量差）}
 */
export function weightRun({ days = 7 * 120, stopWeek = Infinity, doseScale = 1 } = {}) {
  const out = [];
  let W = W0;
  // 食慾的反應不會跟著每天的濃度起伏：用前 7 天的平均濃度（每天取 4 點）
  const cs = [];
  for (let q = 0; q <= days * 4; q++) cs.push(conc(q / 4, stopWeek, doseScale));
  const avg = day => { let s = 0, n = 0; for (let q = Math.max(0, day * 4 - 27); q <= day * 4; q++) { s += cs[q]; n++; } return s / n; };
  for (let day = 0; day <= days; day++) {
    const c = cs[day * 4];
    const D = DMAX * avg(day);
    const back = (ALPHA + GAMMA) * (W0 - W);
    const gap = back - D;                 // 正：吃得比消耗多（體重回升）
    out.push({ day, c, W, D, back, gap });
    W += gap / RHO;
  }
  return out;
}

/** 天然 GLP-1：飯後釋放 n 個分子，第 i 個在 releaseAt[i] 分鐘釋放、在 dieAt[i] 分鐘被分解 */
export function hormoneRun({ n = 400, seed = 11, releaseMin = 0, releaseDur = 6 } = {}) {
  const r = rng(seed);
  const k = Math.log(2) / GLP1_HALF_MIN;
  const mol = [];
  for (let i = 0; i < n; i++) {
    const rel = releaseMin + releaseDur * r();
    const life = -Math.log(1 - r()) / k;     // 指數分布：半衰期 2 分鐘
    mol.push({ rel, die: rel + life, x: r(), y: r(), vx: r() - 0.5, vy: r() - 0.5 });
  }
  return mol;
}
