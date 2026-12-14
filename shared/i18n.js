// 多語系：原本的程式只寫繁體中文，這裡在「畫字」和「寫進網頁」的時候換成譯文，模擬程式不用改。
// 對照表由 tools/build_public.mjs 產生（window.I18N）。# 代表數字，* 代表任意文字；譯文可用 $1、{$1*10000}、{M$1}（月份）、{Y$1}（西元年或年數）。
(root => {
  const NUM = /\d(?:[\d,.]*\d)?|[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, HAN = /[㐀-鿿]/, MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  function makeTr(D) {
    const exact = new Map(), wild = [], cache = new Map();
    for (const [k, v] of Object.entries(D.dict)) if (k.includes('*')) wild.push([new RegExp('^' + k.split(/([#*])/).map(p => p === '#' ? '(\\d(?:[\\d,.]*\\d)?|[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)' : p === '*' ? '(.+?)' : esc(p)).join('') + '$', 's'), v]); else exact.set(k, v);
    const chars = s => D.chars ? [...s].map(c => D.chars[c] ?? c).join('') : s;
    const fill = (v, g) => { let i = 0; return v.replace(/\{([MY])\$(\d)\}|\{\$(\d)([*/])(\d+)\}|\$(\d)|#/g, (m, f, fn, n, op, k, p) => {
        if (f === 'M') return MON[g[fn - 1] - 1] ?? g[fn - 1];
        if (f === 'Y') return /^(19|20)\d\d$/.test(g[fn - 1]) ? g[fn - 1] : g[fn - 1] + ' yr';
        if (op) { const x = +g[n - 1].replace(/,/g, ''); return (+(op === '*' ? x * k : x / k).toPrecision(12)).toLocaleString('en-US', { maximumFractionDigits: 4 }); }
        return p ? g[p - 1] : g[i++] ?? '';
      });
    };
    const core = s => {
      const nums = s.match(NUM) ?? [], v = exact.get(s.replace(NUM, '#')) ?? exact.get(s);
      if (v !== undefined) return fill(v, nums);
      for (const [re, w] of wild) { const m = re.exec(s); if (m) return fill(w, m.slice(1).map(x => tr(x))); }
      if (!D.chars) root.__i18nMiss?.add(s);
      return chars(s);
    };
    function tr(s) {
      s = String(s); if (!HAN.test(s) && !exact.has(s.trim())) return s;
      let r = cache.get(s); if (r !== undefined) return r;
      const [, a, b, c] = /^(\s*)([\s\S]*?)(\s*)$/.exec(s); r = a + core(b.replace(/\s*\n\s*/g, ' ')) + c;
      if (cache.size > 5000) cache.clear(); cache.set(s, r); return r;
    }
    return tr;
  }
  root.makeTr = makeTr;
  if (typeof document === 'undefined' || !root.I18N) return;
  const D = root.I18N, tr = root.tr = makeTr(D), P = CanvasRenderingContext2D.prototype, done = new WeakMap();

  // 畫布上的字：換譯文與字型；譯文太長就縮小，並且不讓它超出畫面
  const measure = P.measureText, FIT = new Map();
  const fontOf = f => D.font ? f.replace(/"PingFang TC"|"Noto Sans TC"/g, D.font) : f;
  function plan(g, s) {
    const f = g.font, key = f + '\n' + s; let p = FIT.get(key); if (p) return p;
    const t = tr(s), px = +(/([\d.]+)px/.exec(f)?.[1] ?? 16), w0 = measure.call(g, s).width; let nf = fontOf(f);
    g.font = nf; let w = measure.call(g, t).width; const room = Math.max(w0 * 1.35, w0 + px * 2.2);
    if (D.fit && w > room) { const k = Math.max(.6, room / w); nf = nf.replace(/([\d.]+)px/, (_, n) => (n * k).toFixed(1) + 'px'); g.font = nf; w = measure.call(g, t).width; }
    g.font = f; p = { t, nf, w, w0 }; if (FIT.size > 4000) FIT.clear(); FIT.set(key, p); return p;
  }
  for (const k of ['fillText', 'strokeText']) {
    const draw = P[k];
    P[k] = function (s, x, y, ...rest) {
      s = String(s); if (!HAN.test(s)) return draw.call(this, s, x, y, ...rest);
      const p = plan(this, s), f = this.font, m = this.getTransform(), al = this.textAlign;
      if (D.fit && Math.abs(m.b) < 1e-6 && m.a > 0) {
        const off = w => al === 'center' ? w / 2 : al === 'right' || al === 'end' ? w : 0, W = this.canvas.width, L = x => x * m.a + m.e;
        const l0 = L(x - off(p.w0)), r0 = L(x - off(p.w0) + p.w0), l = L(x - off(p.w)), r = L(x - off(p.w) + p.w), pad = 12;
        if (r > W - pad && r0 <= W) x -= (r - W + pad) / m.a; else if (l < pad && l0 >= 0) x += (pad - l) / m.a;
      }
      this.font = p.nf; draw.call(this, p.t, x, y, ...rest); this.font = f;
    };
  }
  P.measureText = function (s) { s = String(s); if (!HAN.test(s)) return measure.call(this, s); const p = plan(this, s), f = this.font; this.font = p.nf; const r = measure.call(this, p.t); this.font = f; return r; };

  // 網頁上的字
  const ATTR = ['placeholder', 'title', 'aria-label'];
  function text(n) { if (done.get(n) === n.data || /^(SCRIPT|STYLE)$/.test(n.parentNode?.tagName) || n.parentNode?.closest?.('[data-no-i18n]')) return; const t = tr(n.data); if (t !== n.data) n.data = t; done.set(n, t); }
  function walk(e) {
    if (e.nodeType === 3) return text(e); if (e.nodeType !== 1) return;
    for (const x of [e, ...e.querySelectorAll('[placeholder],[title],[aria-label]')]) for (const a of ATTR) if (x.hasAttribute(a)) { const v = x.getAttribute(a), t = tr(v); if (t !== v) x.setAttribute(a, t); }
    const w = document.createTreeWalker(e, 4), L = []; while (w.nextNode()) L.push(w.currentNode); L.forEach(text);
  }
  new MutationObserver(ms => { for (const m of ms) { if (m.type === 'characterData') text(m.target); else if (m.type === 'attributes') walk(m.target); else m.addedNodes.forEach(walk); } }).observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTR });
})(typeof window === 'undefined' ? globalThis : window);
