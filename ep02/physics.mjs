// 三體模擬的物理核心：網頁（錄影）與 Node（統計）共用同一份程式，保證算出來的軌跡完全一樣。
//
// 單位：長度 AU（天文單位）、時間 年、質量 太陽質量；G = 4π²（地球繞太陽 1 AU、1 年一圈）。
// 8 字形軌道等「數學示範」情境另用 G = 1 的無因次單位（scene.G 指定）。
// 三維計算（z 省略時為 0）；平面上的三體太容易正面相撞，不符合真實情況。
//
// 做法：先用自適應步長的 4 階辛積分（Yoshida）把整段時間算完，存下每一步的位置與速度；
// 播放時再依時間做三次 Hermite 插值。這樣軌跡和播放速度、影格率無關。

export const G_SI = 4 * Math.PI * Math.PI;

// 固定種子的亂數（每次結果都一樣）
export function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
}

// Yoshida 4 階係數
// 直接寫成常數：Math.cbrt 等函式在不同的 JavaScript 引擎上，最後一位小數可能不同，
// 混沌系統會把這種差異放大，使瀏覽器（錄影）和 Node（統計）算出不同的結局。
// 積分過程只用加減乘除與 Math.sqrt（IEEE 754 規定必須精確到最後一位，各引擎結果相同）。
const W1 = 1.3512071919596578;          // 1 / (2 − 2^(1/3))
const W0 = -1.7024143839193153;         // −2^(1/3) / (2 − 2^(1/3))
const len3 = (a, b, c) => Math.sqrt(a * a + b * b + c * c);
const C = [W1 / 2, (W0 + W1) / 2, (W0 + W1) / 2, W1 / 2];
const D = [W1, W0, W1];

function accel(G, m, x, y, z, ax, ay, az, n, soft2, alive) {
  ax.fill(0); ay.fill(0); az.fill(0);
  for (let i = 0; i < n; i++) {
    if (!alive[i]) continue;          // 已併入其他天體的不再計算（位置重疊，距離為 0）
    for (let j = i + 1; j < n; j++) {
      if (!alive[j]) continue;
      const dx = x[j] - x[i], dy = y[j] - y[i], dz = z[j] - z[i];
      const r2 = dx * dx + dy * dy + dz * dz + soft2;
      const inv = 1 / (r2 * Math.sqrt(r2));
      // 質量為 0 的是測試粒子（行星）：受力但不施力
      const fi = G * m[j] * inv, fj = G * m[i] * inv;
      ax[i] += fi * dx; ay[i] += fi * dy; az[i] += fi * dz;
      ax[j] -= fj * dx; ay[j] -= fj * dy; az[j] -= fj * dz;
    }
  }
}

// 自適應步長：取所有成對組合中最短的「軌道時間尺度」的 eta 倍
function stepSize(G, m, x, y, z, vx, vy, vz, n, eta, alive) {
  let best = Infinity;
  for (let i = 0; i < n; i++) {
    if (!alive[i]) continue;
    for (let j = i + 1; j < n; j++) {
      if (!alive[j]) continue;
      const mu = G * (m[i] + m[j]);
      if (mu <= 0) continue;
      const r = len3(x[j] - x[i], y[j] - y[i], z[j] - z[i]);
      const v = len3(vx[j] - vx[i], vy[j] - vy[i], vz[j] - vz[i]);
      const tff = Math.sqrt(r * r * r / mu);       // 自由落體時間尺度
      const tcr = r / (v + 1e-12);                 // 交會時間尺度
      best = Math.min(best, tff, tcr);
    }
  }
  return eta * best;
}

export function energy(G, bodies) {
  let k = 0, u = 0;
  for (let i = 0; i < bodies.length; i++) {
    const a = bodies[i];
    const vz = a.vz ?? 0;
    k += 0.5 * a.m * (a.vx * a.vx + a.vy * a.vy + vz * vz);
    for (let j = i + 1; j < bodies.length; j++) {
      const b = bodies[j];
      u -= G * a.m * b.m / len3(b.x - a.x, b.y - a.y, (b.z ?? 0) - (a.z ?? 0));
    }
  }
  return k + u;
}

// 把質心移到原點、總動量歸零
export function centerOfMass(bodies) {
  const M = bodies.reduce((s, b) => s + b.m, 0);
  if (M <= 0) return bodies;
  for (const k of ['x', 'y', 'z', 'vx', 'vy', 'vz']) {
    const c = bodies.reduce((s, b) => s + b.m * (b[k] ?? 0), 0) / M;
    for (const b of bodies) b[k] = (b[k] ?? 0) - c;
  }
  return bodies;
}

/**
 * 逐步計算器：integrate() 與網頁版的「邊播邊算」共用同一段計算，步驟完全相同。
 * scene：{ G, bodies: [{ m, x, y, vx, vy, r? }], eta?, soft? }
 *   r：天體半徑（AU），行星進入恆星半徑內視為墜入；兩顆恆星的距離小於半徑和視為碰撞
 * opts：{ dtMax? }
 * 回傳 st：{ t, steps, G, n, m, x, y, z, vx, vy, vz, alive, events, step(tEnd?) }
 *   st.step(tEnd) 前進一步；tEnd 只用來讓最後一步剛好停在終點（省略時為不限）。
 */
export function stepper(scene, opts = {}) {
  const G = scene.G ?? G_SI;
  const n = scene.bodies.length;
  const m = new Float64Array(scene.bodies.map(b => b.m));
  const R = scene.bodies.map(b => b.r ?? 0);
  const x = new Float64Array(scene.bodies.map(b => b.x));
  const y = new Float64Array(scene.bodies.map(b => b.y));
  const z = new Float64Array(scene.bodies.map(b => b.z ?? 0));
  const vx = new Float64Array(scene.bodies.map(b => b.vx));
  const vy = new Float64Array(scene.bodies.map(b => b.vy));
  const vz = new Float64Array(scene.bodies.map(b => b.vz ?? 0));
  const ax = new Float64Array(n), ay = new Float64Array(n), az = new Float64Array(n);
  const alive = new Array(n).fill(true);
  const eta = scene.eta ?? 0.002;
  const soft2 = (scene.soft ?? 0) * (scene.soft ?? 0);
  const dtMax = opts.dtMax ?? Infinity;

  const events = [];
  // 被移除的天體（墜入或併合）：質量歸零、位置跟著吞掉它的天體
  const absorbed = new Array(n).fill(-1);
  const checkContacts = t => {
    for (let i = 0; i < n; i++) {
      if (!alive[i]) continue;
      for (let j = i + 1; j < n; j++) {
        if (!alive[j]) continue;
        const rr = R[i] + R[j];
        if (rr <= 0) continue;
        if (len3(x[j] - x[i], y[j] - y[i], z[j] - z[i]) < rr) {
          // 較輕的併入較重的，動量守恆
          const [big, small] = m[i] >= m[j] ? [i, j] : [j, i];
          const M = m[big] + m[small];
          if (M > 0) {
            vx[big] = (m[big] * vx[big] + m[small] * vx[small]) / M;
            vy[big] = (m[big] * vy[big] + m[small] * vy[small]) / M;
            vz[big] = (m[big] * vz[big] + m[small] * vz[small]) / M;
          }
          m[big] = M; m[small] = 0; alive[small] = false; absorbed[small] = big;
          events.push({ t, type: scene.bodies[small].m === 0 ? 'fall' : 'merge', i: small, j: big });
        }
      }
    }
  };
  const followAbsorbed = () => {
    for (let i = 0; i < n; i++) if (absorbed[i] >= 0) {
      const a = absorbed[i];
      x[i] = x[a]; y[i] = y[a]; z[i] = z[a]; vx[i] = vx[a]; vy[i] = vy[a]; vz[i] = vz[a];
    }
  };

  const st = { t: 0, steps: 0, G, n, m, x, y, z, vx, vy, vz, alive, events };
  st.step = (tEnd = Infinity) => {
    let dt = Math.min(stepSize(G, m, x, y, z, vx, vy, vz, n, eta, alive), dtMax, tEnd - st.t);
    if (!(dt > 0)) dt = 1e-9;
    for (let s = 0; s < 4; s++) {
      const c = C[s] * dt;
      for (let i = 0; i < n; i++) { x[i] += c * vx[i]; y[i] += c * vy[i]; z[i] += c * vz[i]; }
      if (s < 3) {
        accel(G, m, x, y, z, ax, ay, az, n, soft2, alive);
        const d = D[s] * dt;
        for (let i = 0; i < n; i++) { vx[i] += d * ax[i]; vy[i] += d * ay[i]; vz[i] += d * az[i]; }
      }
    }
    st.t += dt;
    st.steps++;
    checkContacts(st.t);
    followAbsorbed();
  };
  return st;
}

/**
 * 積分到 tEnd，回傳軌跡。
 * scene：同 stepper()
 * opts：{ tEnd, maxSteps?, dtMax?, store?（預設 true）, onStep?(t, state) 回傳 true 時提早結束 }
 * 回傳：{ t: Float64Array, s: Float64Array（每步 n×6：x,y,z,vx,vy,vz）, n, events: [{ t, type, i, j }], alive }
 */
export function integrate(scene, opts) {
  const st = stepper(scene, opts);
  const { G, n, m, x, y, z, vx, vy, vz, alive, events } = st;
  const maxSteps = opts.maxSteps ?? 5e6;
  const store = opts.store !== false;   // false：只要最後結果，不存每一步（統計用，省記憶體）

  let cap = 4096;
  const W = n * 6;
  let T = new Float64Array(cap), S = new Float64Array(cap * W);
  let k = 0;
  const save = t => {
    if (!store) k = 0;
    if (k >= cap) {
      cap *= 2;
      const T2 = new Float64Array(cap); T2.set(T); T = T2;
      const S2 = new Float64Array(cap * W); S2.set(S); S = S2;
    }
    T[k] = t;
    const o = k * W;
    for (let i = 0; i < n; i++) {
      const q = o + i * 6;
      S[q] = x[i]; S[q + 1] = y[i]; S[q + 2] = z[i]; S[q + 3] = vx[i]; S[q + 4] = vy[i]; S[q + 5] = vz[i];
    }
    k++;
  };

  save(0);
  while (st.t < opts.tEnd && st.steps < maxSteps) {
    st.step(opts.tEnd);
    save(st.t);
    if (opts.onStep && opts.onStep(st.t, { m, x, y, z, vx, vy, vz, alive, G })) break;
  }
  return { t: T.subarray(0, k), s: S.subarray(0, k * W), n, events, alive, steps: st.steps, G, m };
}

/** 在時間 t 取得所有天體的位置（三次 Hermite 插值，用到速度，所以步與步之間也很平滑） */
export function sample(traj, t, out = null) {
  const { t: T, s: S, n } = traj;
  out = out ?? Array.from({ length: n }, () => ({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 }));
  if (t <= T[0]) return fill(out, S, 0, n);
  const last = T.length - 1;
  if (t >= T[last]) return fill(out, S, last, n);
  // 二分搜尋
  let lo = 0, hi = last;
  while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (T[mid] <= t) lo = mid; else hi = mid; }
  const h = T[hi] - T[lo], u = (t - T[lo]) / h;
  const u2 = u * u, u3 = u2 * u;
  const h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
  const a = lo * n * 6, b = hi * n * 6;
  for (let i = 0; i < n; i++) {
    const p = a + i * 6, q = b + i * 6, o = out[i];
    o.x = h00 * S[p] + h10 * h * S[p + 3] + h01 * S[q] + h11 * h * S[q + 3];
    o.y = h00 * S[p + 1] + h10 * h * S[p + 4] + h01 * S[q + 1] + h11 * h * S[q + 4];
    o.z = h00 * S[p + 2] + h10 * h * S[p + 5] + h01 * S[q + 2] + h11 * h * S[q + 5];
    o.vx = S[p + 3] + (S[q + 3] - S[p + 3]) * u;
    o.vy = S[p + 4] + (S[q + 4] - S[p + 4]) * u;
    o.vz = S[p + 5] + (S[q + 5] - S[p + 5]) * u;
  }
  return out;
}

function fill(out, S, k, n) {
  const o = k * n * 6;
  for (let i = 0; i < n; i++) {
    const q = o + i * 6;
    Object.assign(out[i], { x: S[q], y: S[q + 1], z: S[q + 2], vx: S[q + 3], vy: S[q + 4], vz: S[q + 5] });
  }
  return out;
}

// ===== 情境 =====

// 8 字形軌道（Chenciner & Montgomery 2000 的初始條件，G = m = 1）
export function figureEight() {
  const p = [0.97000436, -0.24308753], v3 = [-0.93240737, -0.86473146];
  return {
    G: 1, eta: 0.002,
    bodies: [
      { m: 1, x: p[0], y: p[1], vx: -v3[0] / 2, vy: -v3[1] / 2 },
      { m: 1, x: -p[0], y: -p[1], vx: -v3[0] / 2, vy: -v3[1] / 2 },
      { m: 1, x: 0, y: 0, vx: v3[0], vy: v3[1] },
    ],
  };
}
export const FIGURE_EIGHT_PERIOD = 6.32591398;

// 兩顆星互繞：質量 m1、m2，半長軸 a（AU）、偏心率 e，從近星點開始
export function binary(m1, m2, a, e) {
  const M = m1 + m2;
  const rp = a * (1 - e);
  const vp = Math.sqrt(G_SI * M * (1 + e) / (a * (1 - e)));
  return centerOfMass([
    { m: m1, x: -rp * m2 / M, y: 0, vx: 0, vy: -vp * m2 / M },
    { m: m2, x: rp * m1 / M, y: 0, vx: 0, vy: vp * m1 / M },
  ]);
}

/**
 * 隨機三星系統（統計用，也用來挑選畫面）：
 * 質量各在 [mMin, mMax] 太陽質量之間，位置隨機落在半徑 size AU 的球內，
 * 速度方向隨機，大小調整成動能 = Q × |位能|（Q < 0.5 代表整體是束縛系統）。
 * 恆星半徑依質量估算（R ≈ R☉ × m），兩顆星的距離小於半徑和視為相撞。
 */
export const R_SUN_AU = 0.00465;
export function randomTriple(seed, { size = 5, mMin = 0.5, mMax = 1.5, Q = null } = {}) {
  const r = rng(seed);
  // 球內均勻的隨機點（拒絕取樣，只用加減乘除，各引擎結果相同）
  const ball = () => {
    for (;;) {
      const x = 2 * r() - 1, y = 2 * r() - 1, z = 2 * r() - 1, d = x * x + y * y + z * z;
      if (d <= 1 && d > 1e-6) return [x, y, z, d];
    }
  };
  const dir = () => { const [x, y, z, d] = ball(), k = 1 / Math.sqrt(d); return [x * k, y * k, z * k]; };
  const bodies = [];
  for (let i = 0; i < 3; i++) {
    const m = mMin + (mMax - mMin) * r();
    const [x, y, z] = ball();
    // 恆星半徑：主序星大致與質量成正比（0.5～1.5 倍太陽質量的範圍內）
    bodies.push({ m, x: size * x, y: size * y, z: size * z, vx: 0, vy: 0, vz: 0, r: R_SUN_AU * m });
  }
  for (const b of bodies) [b.vx, b.vy, b.vz] = dir();
  centerOfMass(bodies);
  const q = Q ?? 0.2 + 0.4 * r();
  const K = bodies.reduce((s, b) => s + 0.5 * b.m * (b.vx * b.vx + b.vy * b.vy + b.vz * b.vz), 0);
  const U = energy(G_SI, bodies.map(b => ({ ...b, vx: 0, vy: 0, vz: 0 })));
  const k = Math.sqrt(q * Math.abs(U) / K);
  for (const b of bodies) { b.vx *= k; b.vy *= k; b.vz *= k; }
  return { G: G_SI, eta: 0.002, bodies, Q: q };
}

// 行星情境：恆星 0 帶著一顆 1 AU 的行星，另一對互繞的恆星（1、2）在外圈繞行，軌道有點擠
export function planetScene(seed) {
  const r = rng(seed * 7919 + 13);
  const mA = 1.0, mB = 0.8, mC = 0.6;
  const ain = 1.2 + 1.2 * r(), aout = 4 + 5 * r(), eout = 0.3 + 0.4 * r();
  // 傾角（約 ±11 度）與方位：直接取 sin/cos 的值，不呼叫三角函式（各引擎結果才會相同）
  const si = (r() - 0.5) * 0.4, ci = Math.sqrt(1 - si * si);
  let cp, sp;
  for (;;) { const a = 2 * r() - 1, b = 2 * r() - 1, d = a * a + b * b; if (d <= 1 && d > 1e-6) { const k = 1 / Math.sqrt(d); cp = a * k; sp = b * k; break; } }
  // 內側那一對
  const pair = binary(mB, mC, ain, 0.1 * r());
  // 外圈軌道：那一對的質心繞恆星 0，從遠星點出發
  const M = mA + mB + mC, ra = aout * (1 + eout);
  const va = Math.sqrt(G_SI * M * (1 - eout) / ra);
  // 相對位置與相對速度（那一對的質心 − 恆星 0），依質量比例分給兩邊，總動量為零
  const rx = ra * cp, ry = ra * sp * ci, rz = ra * sp * si;
  const ux = -va * sp, uy = va * cp * ci, uz = va * cp * si;
  const fA = (mB + mC) / M, fP = mA / M;
  const bodies = [
    { m: mA, x: -rx * fA, y: -ry * fA, z: -rz * fA, vx: -ux * fA, vy: -uy * fA, vz: -uz * fA, r: R_SUN_AU },
    ...pair.map(b => ({ m: b.m, x: rx * fP + b.x, y: ry * fP + b.y, z: rz * fP, vx: ux * fP + b.vx, vy: uy * fP + b.vy, vz: uz * fP, r: R_SUN_AU * b.m })),
  ];
  // 行星：繞恆星 0，1 AU 圓軌道
  const vp = Math.sqrt(G_SI * mA / 1);
  bodies.push({ m: 0, x: bodies[0].x + 1, y: bodies[0].y, z: bodies[0].z, vx: bodies[0].vx, vy: bodies[0].vy + vp, vz: bodies[0].vz, r: 0 });
  return { G: G_SI, eta: 0.002, bodies: centerOfMass(bodies) };
}

// 半人馬座 α：A 1.08、B 0.91 太陽質量，週期 79.9 年、偏心率 0.52；
// 比鄰星 0.12 太陽質量，放在 1 萬 3 千 AU 外；A 星旁放一顆 1.25 AU 的行星（約在宜居帶）
export function alphaCen() {
  const a = 23.335571740202212;   // 由克卜勒第三定律：週期 79.91 年、總質量 1.99 太陽質量
  const [A, B] = binary(1.08, 0.91, a, 0.52);
  const dP = 13000, vP = Math.sqrt(G_SI * 2.11 / dP) * 0.6;
  const prox = { m: 0.12, x: -dP * 0.6, y: dP * 0.8, z: 0, vx: -vP * 0.8, vy: -vP * 0.6, vz: 0, r: 0.0007 };
  const stars = centerOfMass([{ ...A, r: R_SUN_AU * 1.22 }, { ...B, r: R_SUN_AU * 0.86 }, prox]);
  // 行星要在質心調整之後，才依 A 星的位置與速度擺放
  const S = stars[0], ap = 1.25, vp = Math.sqrt(G_SI * 1.08 / ap);
  const planet = { m: 0, x: S.x + ap, y: S.y, z: S.z, vx: S.vx, vy: S.vy + vp, vz: S.vz, r: 0 };
  return { G: G_SI, eta: 0.003, bodies: [...stars, planet] };
}

/**
 * 判斷是否有一顆星「被甩出去」，回傳被甩出的編號或 -1。三個條件都要成立：
 *   1. 距離最近的兩顆互相束縛（它們是留下來的那一對）
 *   2. 第三顆離那一對的質心超過 farAU
 *   3. 第三顆相對於那一對的能量為正（已經逃逸，不會再回來）
 * 2026-12-13 修正：原本沒有條件 1，遠方的星還受束縛時，會把近距離互繞的其中一顆誤判為甩出。
 */
export function escaped(G, m, x, y, z, vx, vy, vz, farAU, alive = [true, true, true]) {
  // 已相撞的星位置跟著吞掉它的那顆（距離 0），自然會被當成一對
  let r = Infinity, i = 0, j = 1, k = 2;
  for (const [a, b, c] of [[0, 1, 2], [0, 2, 1], [1, 2, 0]]) {
    const d = len3(x[b] - x[a], y[b] - y[a], z[b] - z[a]);
    if (d < r) { r = d; j = a; k = b; i = c; }
  }
  const M = m[j] + m[k];
  if (!alive[i] || M <= 0) return -1;
  const vr = len3(vx[k] - vx[j], vy[k] - vy[j], vz[k] - vz[j]);
  if (0.5 * vr * vr >= G * M / r) return -1;
  const c = a => (m[j] * a[j] + m[k] * a[k]) / M;
  const d = len3(x[i] - c(x), y[i] - c(y), z[i] - c(z));
  if (d < farAU) return -1;
  const v = len3(vx[i] - c(vx), vy[i] - c(vy), vz[i] - c(vz));
  return 0.5 * v * v > G * (M + m[i]) / d ? i : -1;
}
