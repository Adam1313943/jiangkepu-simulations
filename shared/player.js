// 共用播放器：場景清單、播放／暫停、重播、上下一段、自動連播、全螢幕。
// 各集頁面呼叫 mount({ canvas, scenes, make, draw, ready })：
//   scenes：[[代號, 名稱], …]；make(代號)：產生一個新的播放狀態；draw(g, 狀態)：畫出一格。
const DT = 1 / 60;   // 模擬固定用每秒 60 步，和螢幕更新率無關（120 Hz 螢幕不會變成兩倍速）

export function mount({ canvas, scenes, make, draw, ready }) {
  const g = canvas.getContext('2d');
  const ui = document.createElement('div');
  ui.id = 'player';
  ui.innerHTML = `<div id="progress"><i></i></div>
    <div class="row">
      <button id="pPlay" aria-label="播放或暫停"></button><button id="pAgain">↺ 重播</button>
      <button id="pPrev">← 上一段</button><button id="pNext">下一段 →</button>
      <label><input id="pAuto" type="checkbox" checked> 自動連播</label>
      <button id="pFull">⛶ 全螢幕</button>
    </div>
    <div id="chips"></div>`;
  canvas.after(ui);
  const $ = id => document.getElementById(id);
  const bar = ui.querySelector('#progress i');
  const chips = scenes.map(([key, label], i) => {
    const b = document.createElement('button');
    b.textContent = `${i + 1}. ${label}`;
    b.onclick = () => open(i);
    $('chips').append(b);
    return b;
  });

  let idx = 0, st = null, t = 0, playing = true, acc = 0, last = performance.now();
  const ended = () => !st || t > st.end;

  let loaded = false;   // 圖片載完之前不能操作
  function open(i, remember = true) {
    if (!loaded) return;
    idx = (i + scenes.length) % scenes.length;
    st = make(scenes[idx][0]); t = 0; acc = 0; playing = true;
    chips.forEach((b, k) => b.classList.toggle('on', k === idx));
    if (remember) history.replaceState(null, '', location.pathname + location.search + '#' + scenes[idx][0]);
    step();
    sync();
  }
  function step() { st.step(t, DT); draw(g, st); t += DT; }
  function sync() {
    $('pPlay').textContent = ended() ? '▶ 再看一次' : playing ? '⏸ 暫停' : '▶ 播放';
    bar.style.width = st ? Math.min(100, t / st.end * 100) + '%' : 0;
  }
  function toggle() { if (!loaded) return; if (ended()) open(idx); else { playing = !playing; sync(); } }

  $('pPlay').onclick = toggle;
  canvas.onclick = toggle;
  $('pAgain').onclick = () => open(idx);
  $('pPrev').onclick = () => open(idx - 1);
  $('pNext').onclick = () => open(idx + 1);
  $('pFull').onclick = () => canvas.requestFullscreen?.();
  if (!canvas.requestFullscreen) $('pFull').hidden = true;
  addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|BUTTON|A)$/.test(e.target.tagName)) return;
    if (e.code === 'Space') { e.preventDefault(); toggle(); }
    else if (e.code === 'ArrowRight') open(idx + 1);
    else if (e.code === 'ArrowLeft') open(idx - 1);
  });

  function loop(now) {
    acc = Math.min(acc + (now - last) / 1000, DT * 4); last = now;   // 電腦跑不動時放慢，不跳格
    if (playing && !ended()) {
      while (acc >= DT && !ended()) { step(); acc -= DT; }
      sync();
      if (ended() && $('pAuto').checked && idx < scenes.length - 1) open(idx + 1);
    } else acc = 0;
    requestAnimationFrame(loop);
  }
  $('pPlay').textContent = '載入中…';
  window.simPlayer = { scenes, open, make, draw, g };   // 主控台或測試用
  Promise.resolve(ready).then(() => {
    loaded = true;
    const want = scenes.findIndex(([k]) => k === location.hash.slice(1));
    open(Math.max(0, want), false);
    last = performance.now();
    requestAnimationFrame(loop);
  }, err => {
    $('pPlay').textContent = '載入失敗';
    ui.insertAdjacentHTML('afterbegin', '<p class="err">圖片載入失敗，請重新整理。若是直接打開檔案，請改用本機伺服器（見 README）。</p>');
    console.error(err);
  });
}
