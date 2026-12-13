// 第 12 集「冥王星的天空」模型層：軌道、日照、掩星亮度、實測數據
export const D2R = Math.PI / 180;
export function rng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
export function starField(n, seed) {
  const r = rng(seed);
  return Array.from({ length: n }, () => ({ x: r(), y: r(), m: 0.3 + r() * 0.7, tw: r() * 6.28 }));
}
// ----- 冥王星軌道（克卜勒）：半長軸 39.48 天文單位、離心率 0.2488、週期 248 年、近日點 1989.68 -----
export const ORB = { a: 39.48, e: 0.2488, P: 248, t0: 1989.68 };
export function orbit(year) {
  const M = 2 * Math.PI * (year - ORB.t0) / ORB.P; let E = M;
  for (let i = 0; i < 12; i++) E -= (E - ORB.e * Math.sin(E) - M) / (1 - ORB.e * Math.cos(E));
  const nu = 2 * Math.atan2(Math.sqrt(1 + ORB.e) * Math.sin(E / 2), Math.sqrt(1 - ORB.e) * Math.cos(E / 2));
  return { nu, r: ORB.a * (1 - ORB.e * Math.cos(E)) };
}
const RP = ORB.a * (1 - ORB.e);
export const sunlight = year => (RP / orbit(year).r) ** 2;            // 相對於近日點
const NU0 = orbit(1988.05).nu;                                        // 北半球春分：1988 年 1 月
export const subsolar = year => Math.asin(Math.sin(60 * D2R) * Math.sin(orbit(year).nu - NU0)) / D2R;   // 傾角 120 度 → 有效 60 度
// 某緯度一天平均收到的陽光（相對值）
export function daily(lat, year) {
  const f = lat * D2R, d = subsolar(year) * D2R, c = -Math.tan(f) * Math.tan(d);
  const h = c >= 1 ? 0 : c <= -1 ? Math.PI : Math.acos(c);
  return sunlight(year) / Math.PI * (h * Math.sin(f) * Math.sin(d) + Math.cos(f) * Math.cos(d) * Math.sin(h));
}
// ----- 掩星亮度：等溫大氣折射（Baum & Code 1953），x＝離半光點的距離（以標高為單位，外側為正）-----
export function refract(x) {
  let lo = 1e-6, hi = 1 - 1e-9;
  for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; ((1 / m - 2) + Math.log(1 / m - 1) > -x) ? lo = m : hi = m; }
  return (lo + hi) / 2;
}
// ----- 實測：地表氣壓（微巴）Meza 等 2019 表 2 -----
export const MEZA = [[1988.44, 4.28, .44], [2002.64, 8.08, .18], [2007.45, 10.29, .44], [2008.47, 11.11, .59], [2008.48, 10.52, .51], [2010.12, 10.36, .4],
  [2010.42, 11.24, .96], [2011.42, 9.39, .7], [2012.55, 11.05, .08], [2013.34, 12.0, .09], [2015.49, 12.71, .14], [2016.55, 12.04, .41]];
// ----- 實測：離中心 1215 公里處氣壓（微巴）：Meza 2019、Arimatsu 2020、Sicardy 2021、Sickafoose 2026（含霧霾，排除低品質三筆）-----
export const P1215 = [[2012.55, 6.07, .044, 'a'], [2013.34, 6.53, .049, 'a'], [2015.49, 6.92, .076, 'a'], [2016.55, 6.61, .22, 'a'],
  [2019.54, 5.20, .24, 'b'], [2020.43, 6.665, .28, 'c']];
export const NEW10 = [[2017.60, 10.1, .8], [2018.27, 12.7, 2.7], [2018.62, 5.6, .1], [2018.75, 5.7, .5], [2018.84, 5.8, .3], [2018.89, 1.5, .8], [2021.60, 7.1, .6], [2022.42, 5.2, .1], [2022.64, 4.8, 1.2], [2023.54, 7.6, 4.0]];
