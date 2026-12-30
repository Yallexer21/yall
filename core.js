'use strict';
/* Общее: Telegram, память, экраны, подсказки */
const $ = id => document.getElementById(id);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const icon = n => `<svg><use href="#i-${n}"/></svg>`;
const setIcon = (el, n) => el.querySelector('use').setAttribute('href', '#i-' + n);
const plural = (n, a, b, c) => n % 10 === 1 && n % 100 !== 11 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 11 || n % 100 > 14) ? b : c;
const clock = s => { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const APP = 'https://t.me/yall2101_bot/app';

const tg = window.Telegram?.WebApp;
const inTg = !!tg?.initData;
const has = v => inTg && tg.isVersionAtLeast(v);
const me = tg?.initDataUnsafe?.user || {};
const buzz = (k = 'light') => { if (has('6.1')) try { tg.HapticFeedback.impactOccurred(k); } catch {} };
if (inTg) {
  tg.ready(); tg.expand();
  try { if (has('6.1')) { tg.setHeaderColor('#17111a'); tg.setBackgroundColor('#17111a'); } } catch {}
}
const openLink = url => {
  if (inTg) return url.startsWith('https://t.me/') ? tg.openTelegramLink(url) : tg.openLink(url);
  window.open(url, '_blank', 'noopener');
};
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^=http]');
  if (a && inTg) { e.preventDefault(); openLink(a.href); }
});
const share = (text, url = APP) => openLink('https://t.me/share/url?url=' + encodeURIComponent(url) + '&text=' + encodeURIComponent(text));

/* Память: в браузере и, если открыто в Telegram, в облаке Telegram */
const local = (k, v) => { try { if (v === undefined) return localStorage.getItem('yall-' + k); localStorage.setItem('yall-' + k, v); } catch { return null; } };
const load = (k, cb) => {
  const v = local(k);
  if (v !== null && v !== undefined) cb(v);
  if (has('6.9')) try { tg.CloudStorage.getItem(k, (err, c) => { if (!err && c) cb(c); }); } catch {}
};
const save = (k, v) => { local(k, String(v)); if (has('6.9')) try { tg.CloudStorage.setItem(k, String(v)); } catch {} };

let snackT;
const snack = msg => { const s = $('snack'); s.textContent = msg; s.classList.add('on'); clearTimeout(snackT); snackT = setTimeout(() => s.classList.remove('on'), 3800); };
const script = (src, integrity) => new Promise((ok, no) => {
  const s = document.createElement('script');
  s.src = src; if (integrity) { s.integrity = integrity; s.crossOrigin = 'anonymous'; }
  s.onload = ok; s.onerror = () => { s.remove(); no(new Error('не загрузилось: ' + src)); };
  document.head.append(s);
});

/* Экраны */
const onView = {};
let view = 'home';
const goHome = () => { const d = document.querySelector('dialog[open]'), f = document.querySelector('.stage.full'); d ? d.close() : f ? f.classList.remove('full') : go('home'); };
function go(v, tab) {
  const old = view; view = v;
  document.body.dataset.view = v;
  $$('.view').forEach(s => s.classList.toggle('on', s.id === v));
  $$('#nav button').forEach(b => b.dataset.go === v ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  if (old !== v) { scrollTo(0, 0); buzz('soft'); }
  if (has('6.1')) { tg.BackButton.offClick(goHome); if (v === 'home') tg.BackButton.hide(); else { tg.BackButton.onClick(goHome); tg.BackButton.show(); } }
  for (const f of onView[v] || []) f(tab);
  for (const f of onView['*'] || []) f(v, old);
}
const when = (v, f) => (onView[v] ||= []).push(f);
document.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) go(b.dataset.go, b.dataset.tab); });

/* Окна */
$$('dialog').forEach(d => {
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); });
});
