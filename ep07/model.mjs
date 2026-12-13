// 第 7 集：基因複製（核移植、重編程、iPSC）示意模型
// 網頁錄影與 Node 驗證共用；只用整數與加減乘除比較，兩邊結果一致。
//
// 之後會用到的模擬：
//   成功率：核移植重編程大多失敗（桃莉 277 → 1），用固定種子亂數模擬一批嘗試的結果分布。
//   端粒：成年細胞核端粒已較短，每次分裂再變短；示意長度隨分裂數遞減。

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

// 一批核移植嘗試的示意結果：多數失敗（卵子沒活化/重編程不完全/發育中止），少數成功。
// 回傳每次嘗試的階段（0 死、1 分裂停止、2 著床失敗、3 成功）與統計。
// 對齊桃莉的實際漏斗：277 融合卵 → 約 29 個胚胎 → 約 13 次懷孕 → 1 隻活產。
export function cloneAttempts(N = 277, seed = 7) {
  const r = rng(seed), stage = new Uint8Array(N);
  let reconstructed = 0, embryo = 0, pregnancy = 0, born = 0;
  for (let i = 0; i < N; i++) {
    reconstructed++;
    if (r() < 0.895) { stage[i] = 0; continue; }       // 融合/活化失敗（未成胚胎）
    embryo++;
    if (r() < 0.552) { stage[i] = 1; continue; }       // 體外發育停止
    pregnancy++;
    if (r() < 0.923) { stage[i] = 2; continue; }        // 著床/懷孕失敗
    born++; stage[i] = 3;                               // 活產
  }
  return { N, stage, reconstructed, embryo, pregnancy, born };
}

// 端粒示意：成年供核細胞起始較短，每分裂一次減少固定量。
export function telomere(start, divisions, perDiv = 1) {
  const out = [];
  for (let d = 0; d <= divisions; d++) out.push(Math.max(0, start - d * perDiv));
  return out;
}
