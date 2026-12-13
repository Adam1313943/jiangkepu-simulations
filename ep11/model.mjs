// 第 11 集「模擬宇宙」模型層：亂數、星點。
export function rng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
export function starField(n, seed) {
  const r = rng(seed);
  return Array.from({ length: n }, () => ({ x: r(), y: r(), m: 0.3 + r() * 0.7, tw: r() * 6.28 }));
}
