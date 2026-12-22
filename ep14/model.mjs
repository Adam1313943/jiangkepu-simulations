// 第 14 集「移民火星」模型層：軌道、發射窗口、氣壓與沸點、輻射劑量、生物圈二號、聚落人數
export function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
export function starField(n, seed) { const r = rng(seed); return Array.from({ length: n }, () => ({ x: r(), y: r(), m: 0.3 + r() * 0.7, tw: r() * 6.28 })); }
export const D2R = Math.PI / 180;
// ----- 軌道（天文單位、天）-----
export const A_E = 1, A_M = 1.5237, T_E = 365.256, T_M = 686.98;
export const SYNODIC = 1 / (1 / T_E - 1 / T_M);                 // 會合週期 ≈ 779.9 天
export const A_T = (A_E + A_M) / 2;                              // 霍曼轉移軌道半長軸
export const T_TRANSFER = 0.5 * T_E * Math.pow(A_T, 1.5);        // 半圈 ≈ 259 天（實際任務 7～9 個月）
export const LEAD = 180 - 360 * T_TRANSFER / T_M;                // 出發時火星領先地球約 44 度
export const AU_KM = 1.495978707e8;
export const MIN_KM = 5.46e7, MAX_KM = 4.01e8;                   // 最近、最遠距離（公里）
export const lightMin = km => km / 299792.458 / 60;               // 單程光行時間（分鐘）
// ----- 氣壓與沸點（毫巴、攝氏）-----
export const P_EARTH = 1013.25, P_MARS = 6.36, P_ARMSTRONG = 63, P_TERRA = 20;
// 水的飽和蒸氣壓（Antoine 式，1～100 度）；反過來求某氣壓下的沸點
export const vapor = T => 1.33322 * Math.pow(10, 8.07131 - 1730.63 / (233.426 + T));
export const boilAt = P => { let lo = -10, hi = 120; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; vapor(m) > P ? hi = m : lo = m; } return (lo + hi) / 2; };
// ----- 輻射（毫西弗）-----
export const DOSE_CRUISE = 1.84, DOSE_SURFACE = 0.67, TW_YEAR = 1.62, CXR = 0.02;
export const MISSION = [['去程', 180, DOSE_CRUISE], ['住在火星', 500, DOSE_SURFACE], ['回程', 180, DOSE_CRUISE]];
export const MISSION_TOTAL = MISSION.reduce((s, [, d, r]) => s + d * r, 0);   // ≈ 997
// ----- 生物圈二號：氧氣（%）隨月份（1991-09 起）粗略示意：16 個月由 20.9 降到約 14.5 -----
export const o2At = m => m <= 16 ? 20.9 - (20.9 - 14.5) * Math.pow(m / 16, 1.15) : 14.5;
export const SITE_ALT = 1200;                                                 // 生物圈二號位在海拔約 1,200 公尺的沙漠
export const O2_ALT = p => SITE_ALT + (20.9 - p) / (20.9 - 14.5) * (4080 - SITE_ALT);   // 等效海拔：14.5% 約等於 4,080 公尺（文獻值），中間線性內插示意
// ----- 聚落人數：Salotti 2020 的工時模型（示意化）：需求工時隨人數 N 以共享係數攤分 -----
export const need = N => 0.6 * N + 44;           // 每天要做完的工作（人份）：人越多需求越多，但有固定量（機器、溫室）共用
export const have = N => N;                       // 每人能做一份
export const N_MIN = 110;
