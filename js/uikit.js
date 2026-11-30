// 화면에서 함께 쓰는 작은 도우미
export const $ = s => document.querySelector(s);
export const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const img = (src, cls = '') => `<img class="px-img ${cls}" src="${src}" alt="" decoding="sync">`; // 화면을 바꿀 때 그림이 늦게 나타나지 않게
export function setHTML(el, html) { if (el._h !== html) { el.innerHTML = html; el._h = html; } }
export const secH = (title, count = '') => `<div class="sec-h"><h2>${title}</h2>${count ? `<span class="count">${count}</span>` : ''}</div>`;
export const fmtLeft = ms => {
  const s = Math.max(0, Math.ceil(ms / 1000)), d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d > 0 ? `${d}일 ${h}시간` : h > 0 ? `${h}시간 ${m}분` : `${m}분 ${s % 60}초`;
};
