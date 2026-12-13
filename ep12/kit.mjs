// 共用繪圖工具（外觀與第 6～11 集一致）
import * as M from './model.mjs';
const FONT = '-apple-system, "PingFang TC", "Noto Sans TC", sans-serif';
export const C = { yellow: '#ffcc4d', teal: '#3fe0d0', blue: '#6fa8ff', orange: '#ff9a5a', green: '#58e0a0', red: '#ff5a6e', mute: '#8b98b5', violet: '#b39cff' };
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const smooth = u => u * u * (3 - 2 * u);
export const ease = u => 1 - Math.pow(1 - u, 3);
export const lerp = (a, b, u) => a + (b - a) * u;
export const tri = u => { const m = ((u % 2) + 2) % 2; return m < 1 ? m : 2 - m; };
export const hash = i => { let t = Math.imul(i + 0x9E3779B9, 0x85EBCA6B); t ^= t >>> 13; t = Math.imul(t, 0xC2B2AE35); t ^= t >>> 16; return (t >>> 0) / 4294967296; };
export const appear = (pl, i, dur = 0.5) => pl.show >= i ? clamp((pl.time - (pl.showT[i] ?? 0)) / dur) : 0;
export const since = (pl, i) => pl.show >= i ? pl.time - (pl.showT[i] ?? 0) : 0;
export const stage = (pl, i) => pl.show === i;
export function text(g, s, x, y, { size = 40, color = '#fff', align = 'left', weight = 700, base = 'alphabetic', alpha = 1, shadow = true, font = FONT } = {}) {
  if (alpha <= 0 || !s) return;
  g.save(); g.globalAlpha *= alpha; g.font = `${weight} ${size}px ${font}`; g.textAlign = align; g.textBaseline = base;
  if (shadow) { g.lineWidth = size * 0.16; g.strokeStyle = 'rgba(0,0,0,0.7)'; g.lineJoin = 'round'; g.strokeText(s, x, y); }
  g.fillStyle = color; g.fillText(s, x, y); g.restore();
}
export function bg(g, top = '#0b1222', bottom = '#05070d') { const d = g.createLinearGradient(0, 0, 0, 1080); d.addColorStop(0, top); d.addColorStop(1, bottom); g.fillStyle = d; g.fillRect(0, 0, 1920, 1080); }
export function roundRect(g, x, y, w, h, r) { r = Math.max(0, Math.min(r, w / 2, h / 2)); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
export function star(g, x, y, r, col = '#fff', alpha = 1) {
  if (alpha <= .01 || r <= 0) return; const a0 = g.globalAlpha; g.fillStyle = col;
  g.globalAlpha = a0 * alpha * .28; g.beginPath(); g.arc(x, y, r * 2.4, 0, 7); g.fill(); g.globalAlpha = a0 * alpha; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.globalAlpha = a0;
}
export function glow(g, x, y, r, col, a = 1) { if (a <= 0 || r <= 0) return; g.save(); const d = g.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, col); d.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha *= clamp(a); g.fillStyle = d; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.restore(); }
const SKY = M.starField(620, 1212);
export function nightSky(g, t, bright = 1) {
  bg(g, '#060a18', '#020308'); glow(g, 1380, 330, 560, 'rgba(95,85,190,.26)', bright); glow(g, 480, 760, 500, 'rgba(40,110,190,.22)', bright);
  for (const s of SKY) star(g, s.x * 1920, s.y * 1080, .6 + s.m * 1.5, '#d6e4ff', .7 * s.m * (.6 + .4 * Math.sin(t * 1.5 + s.tw)) * bright);
}
export function sunDisc(g, x, y, r, t, a = 1) { glow(g, x, y, r * 4.6, 'rgba(255,200,90,.55)', a * (.9 + .1 * Math.sin(t * 2))); glow(g, x, y, r * 2, 'rgba(255,240,190,.9)', a); g.save(); g.globalAlpha *= a; g.fillStyle = '#fff6d8'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.restore(); }
export function arrow(g, x1, y1, x2, y2, col, w = 8, a = 1) {
  if (a <= 0) return; const L = Math.hypot(x2 - x1, y2 - y1); if (L < 4) return; const an = Math.atan2(y2 - y1, x2 - x1), h = w * 3.4; g.save(); g.globalAlpha *= a; g.strokeStyle = g.fillStyle = col; g.lineWidth = w; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2 - Math.cos(an) * h * .8, y2 - Math.sin(an) * h * .8); g.stroke(); g.translate(x2, y2); g.rotate(an); g.beginPath(); g.moveTo(0, 0); g.lineTo(-h, -h * .6); g.lineTo(-h, h * .6); g.closePath(); g.fill(); g.restore();
}
export function dot(g, x, y, r, col, a, t) { glow(g, x, y, r * 4, col, a * (.35 + .12 * Math.sin(t * 4 + x))); star(g, x, y, r, '#fff', a); star(g, x, y, r * .7, col, a); }
export function cover(g, img, z, dx, dy, a) { const s = Math.max(1920 / img.width, 1080 / img.height) * z, w = img.width * s, h = img.height * s; g.save(); g.globalAlpha *= a; g.drawImage(img, 960 - w / 2 + dx, 540 - h / 2 + dy, w, h); g.restore(); }
export function chart(g, { x, y, w, h, x0, x1, y0, y1, xt = [], a = 1, yl = '' }) {
  const X = v => x + (v - x0) / (x1 - x0) * w, Y = v => y + h - (v - y0) / (y1 - y0) * h; g.save(); g.globalAlpha *= a; g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 2;
  for (let i = 1; i <= 4; i++) { g.beginPath(); g.moveTo(x, y + h * (1 - i / 4)); g.lineTo(x + w, y + h * (1 - i / 4)); g.stroke(); }
  g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y - 20); g.lineTo(x, y + h); g.lineTo(x + w + 20, y + h); g.stroke();
  for (const v of xt) text(g, `${v}`, X(v), y + h + 50, { size: 34, align: 'center', color: C.mute }); text(g, yl, x, y - 40, { size: 32, color: C.mute }); g.restore(); return { X, Y };
}
export function plane(g, x, y, s, a) {           // 飛機（機頭朝 +x）
  g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 14; g.shadowOffsetY = 8; g.fillStyle = '#f3f6fc';
  g.beginPath(); g.moveTo(58, 0); g.quadraticCurveTo(48, -9, 24, -9); g.lineTo(-44, -7); g.lineTo(-56, 0); g.lineTo(-44, 7); g.lineTo(24, 9); g.quadraticCurveTo(48, 9, 58, 0); g.fill();
  g.beginPath(); g.moveTo(16, -8); g.lineTo(-16, -58); g.lineTo(-28, -58); g.lineTo(-10, -8); g.lineTo(-10, 8); g.lineTo(-28, 58); g.lineTo(-16, 58); g.lineTo(16, 8); g.fill();
  g.beginPath(); g.moveTo(-38, -6); g.lineTo(-56, -26); g.lineTo(-64, -26); g.lineTo(-54, 0); g.lineTo(-64, 26); g.lineTo(-56, 26); g.lineTo(-38, 6); g.fill(); g.shadowColor = 'transparent'; g.fillStyle = '#4d86d8'; g.fillRect(-30, -3, 70, 6); g.restore();
}
// 冥王星地面：藍色薄霧的地平線，冰晶飄落、地面慢慢變白
export function frostGround(g, t, f, dens = 1, wind = 0) {
  const d = g.createLinearGradient(0, 0, 0, 760); d.addColorStop(0, '#02040c'); d.addColorStop(.62, '#0a1a3c'); d.addColorStop(.9, '#3d66b4'); d.addColorStop(1, '#a9c6f5'); g.fillStyle = d; g.fillRect(0, 0, 1920, 1080);
  for (let i = 0; i < 160; i++) star(g, hash(i) * 1920, hash(i + 500) * 480, 1 + hash(i + 3), '#dfe9ff', .55 * (1 - hash(i + 500) * .8)); sunDisc(g, 1430, 300, 9, t, .9);
  const ridge = (y, amp, sd, c0, c1) => { const q = g.createLinearGradient(0, y - amp, 0, y + 300); q.addColorStop(0, c0); q.addColorStop(1, c1); g.fillStyle = q; g.beginPath(); g.moveTo(0, 1080); for (let x = 0; x <= 1920; x += 12) g.lineTo(x, y - amp * (.5 * Math.sin(x * .0042 + sd) + .3 * Math.sin(x * .011 + sd * 2) + .22 * Math.abs(Math.sin(x * .023 + sd * 3)))); g.lineTo(1920, 1080); g.fill(); };
  const mix = (a, b) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], f))).join(',')})`;
  ridge(740, 95, 1, mix([88, 84, 110], [196, 212, 240]), mix([60, 52, 70], [160, 180, 215])); ridge(830, 46, 3, mix([128, 96, 90], [222, 232, 250]), mix([90, 62, 58], [190, 206, 235])); ridge(930, 24, 5.5, mix([158, 118, 102], [244, 249, 255]), mix([96, 66, 58], [206, 220, 244]));
  for (let i = 0; i < 520 * dens; i++) { const z = .35 + hash(i + 70) * .9, k = (hash(i) + t * (.05 + .05 * z) * (1 + wind)) % 1, x = ((hash(i + 900) * 2000 + t * wind * 240 * z + 34 * Math.sin(t * .7 + i)) % 2000 + 2000) % 2000 - 40, y = -30 + k * 1080, r = 2.2 * z; g.save(); g.translate(x, y); g.rotate(t * .8 + i); g.globalAlpha *= .9 * Math.min(1, (1 - k) * 5); g.strokeStyle = '#f1f7ff'; g.lineWidth = 1.3 * z; g.beginPath(); for (let q = 0; q < 3; q++) { const c = Math.cos(q * 1.047) * r * 2.3, s = Math.sin(q * 1.047) * r * 2.3; g.moveTo(-c, -s); g.lineTo(c, s); } g.stroke(); g.restore(); }
}
