// 第 3 集各情境的設定（網頁錄影與 Node 事件計算共用）
import * as M from './model.mjs';

export const ALL34 = Array.from({ length: 34 }, (_, i) => i);

// sim 類：{ kind: 'sim', worlds: [{ opts, title?, shown?: [名牌], self?: 是否畫灰色自身名牌 }], layout: 'single'|'split' }
// 其他類：kind = 'card' | 'bars' | 'trial'
export const SCENES = {
  // 正常組織：細胞平靜地排著，偶爾有 T 細胞巡邏
  normal: o => ({ kind: 'sim', layout: 'single', worlds: [{ opts: { seed: o.seed ?? 11, natural: 0.004, naturalTags: ALL34 } }] }),
  // 手術後殘留：腫瘤被切除，只剩零星幾顆，之後又長回來
  residual: o => ({ kind: 'sim', layout: 'single', worlds: [{
    opts: { seed: o.seed ?? 3, tumor: { cx: 48, cy: 27, r: 10 }, ops: [{ t: o.cutAt ?? 6, op: 'cut', keep: o.keep ?? 7, cx: 48, cy: 27, r: 11 }] } }] }),
  // 名牌特寫：正常細胞只有灰色名牌，癌細胞多了彩色的新名牌；T 細胞比對、攻擊
  tags: o => ({ kind: 'sim', layout: 'single', worlds: [{ self: true, shown: [0, 1, 2, 3],
    opts: { seed: o.seed ?? 5, K: 4, tumor: { cx: 54, cy: 27, r: 7 }, cancerDiv: [60, 80], prolif: 0,
      ops: (o.tcells ?? []).map(c => ({ op: 'spawnT', life: 400, ...c })) } }] }),
  // 煞車：左邊癌細胞踩煞車（T 細胞累了停下），右邊用藥放開煞車（還是抓不完）
  brake: o => {
    // 自然的 T 細胞很少、複製得慢（還沒被疫苗叫醒）
    const base = { seed: o.seed ?? 21, tumor: { cx: 48, cy: 27, r: 7 }, natural: 0.02, prolif: 0.1, naturalTags: [0, 1, 2, 3, 4, 5] };
    return { kind: 'sim', layout: 'split', worlds: [
      { title: '癌細胞踩煞車', opts: { ...base, brake: true } },
      { title: '用藥放開煞車', opts: { ...base, brake: false } },
    ] };
  },
  // 疫苗：認得 34 種名牌的 T 細胞大量增加
  vaccine: o => ({ kind: 'sim', layout: 'single', worlds: [{ shown: ALL34,
    opts: { seed: o.seed ?? 8, tumor: { cx: 48, cy: 27, r: 8 }, natural: 0.05, naturalTags: [0, 1, 2, 3, 4, 5],
      vaccine: { tags: ALL34, at: o.at ?? 8, ramp: 20, rate: 16 / 34 }, tCap: 600 } }] }),
  // 一人一支：病人甲的疫苗，用在病人乙身上
  patients: o => {
    const A = [0, 1, 2, 3, 4, 5].map(g => g + 1), B = [20, 21, 22, 23, 24, 25];
    const vac = { tags: A, at: o.at ?? 6, ramp: 15, rate: 16 / 6 };
    return { kind: 'sim', layout: 'split', worlds: [
      { title: '病人甲＋甲的疫苗', shown: A, opts: { seed: o.seed ?? 31, tumor: { cx: 48, cy: 27, r: 8 }, tumorTags: A, vaccine: vac, tCap: 600 } },
      { title: '病人乙＋甲的疫苗', shown: B, opts: { seed: (o.seed ?? 31) + 1, tumor: { cx: 48, cy: 27, r: 8 }, tumorTags: B, vaccine: vac, tCap: 600 } },
    ] };
  },
  // 免疫逃脫：只教 1 種（n=1）或很多種（n=34）
  escape: o => {
    const n = o.n ?? 1;
    return { kind: 'sim', layout: 'single', worlds: [{ shown: Array.from({ length: n }, (_, i) => i), opts: M.escapeOpts(o.seed ?? 1, n) }] };
  },
  // 結尾：各色 T 細胞在組織裡巡邏
  outro: o => ({ kind: 'sim', layout: 'single', worlds: [{ opts: { seed: o.seed ?? 12, natural: 0.08, naturalTags: ALL34, tCap: 400 } }] }),
  // 字卡、統計、試驗資料
  news: () => ({ kind: 'card', card: 'news' }),
  process: () => ({ kind: 'card', card: 'process' }),
  bars: o => ({ kind: 'bars', data: o.data ?? [] }),
  trial: () => ({ kind: 'trial' }),
};

