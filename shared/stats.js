// 匿名使用統計，送到頻道自架的 Aptabase。沒有 Cookie，不記錄名字、照片和完整網址。
//   page_view     { page, from, lang }       from：friend-link（朋友分享的連結）、站內、直接進來，或來源網站的網域
//   sim_time      { page, seconds }    頁面在前景的秒數
//   video_click   { page }             點了「看影片」
//   friends_*                          見 ep02/friends.html：開始、結局、分享，只有次數與類型
// 只在正式網站運作，自己架設或修改的版本不會送資料。測試時加 ?stat=debug，後台會另外分開。
(() => {
  const debug = new URLSearchParams(location.search).get('stat') === 'debug';
  if (!debug && location.hostname !== 'sim.momosoft.one') return;
  const page = location.pathname.replace(/^.*?(ep\d\d\/|$)/, '$1').replace(/(index)?(\.html)?$/, '').replace(/\/$/, '') || 'home';
  let id; try { id = sessionStorage.getItem('stat'); } catch { }
  if (!id) { id = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join(''); try { sessionStorage.setItem('stat', id); } catch { } }
  let left = 60;                                       // 每頁最多送 60 筆
  const send = (eventName, props = {}) => {
    if (left-- <= 0) return;
    fetch('https://analytics.momosoft.one/api/v0/event', {
      method: 'POST', keepalive: true, credentials: 'omit', referrerPolicy: 'no-referrer',
      headers: { 'Content-Type': 'application/json', 'App-Key': 'A-SH-7099423497' },
      body: JSON.stringify({ timestamp: new Date().toISOString(), sessionId: id, eventName, props: { page, ...props },
        systemProps: { isDebug: debug, locale: navigator.language || '', appVersion: '2.0.0', sdkVersion: 'jiangkepu-sim@2.0.0' } }),
    }).catch(() => { });
  };
  window.simStat = send;
  let from = 'direct'; try { const h = new URL(document.referrer).hostname; from = h === location.hostname ? 'site' : h; } catch { }
  if (page === 'ep02/friends' && /[#&]s=\d/.test(location.hash)) from = 'friend-link';
  send('page_view', { from, lang: document.documentElement.lang });
  document.addEventListener('click', e => { if (e.target.closest?.('a[href*="youtube.com/watch"]')) send('video_click'); }, true);
  let at = document.hidden ? 0 : performance.now();
  const flush = () => { const s = at ? Math.round((performance.now() - at) / 1000) : 0; at = 0; if (s >= 2) send('sim_time', { seconds: s }); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); else at = performance.now(); });
  addEventListener('pagehide', flush);
})();
