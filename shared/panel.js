// 第 1、2 集（可自由操作的頁面）：手機上把控制面板改成按鈕開關
const panel = document.getElementById('panel');
const btn = document.createElement('button');
btn.id = 'panelToggle';
const sync = () => { btn.textContent = panel.classList.contains('open') ? '✕ 收起' : '⚙ 控制面板'; };
btn.onclick = () => { panel.classList.toggle('open'); sync(); };
sync();
document.body.append(btn);
