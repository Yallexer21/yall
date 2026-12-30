'use strict';
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const icon = n => `<svg viewBox="0 0 24 24"><use href="#i-${n}"/></svg>`;
const APP = 'https://t.me/yall2101_bot/app';

/* ---------- Telegram ---------- */
const tg = window.Telegram?.WebApp;
const inTg = !!tg?.initData;
const has = v => inTg && tg.isVersionAtLeast(v);
const buzz = (k = 'light') => { if (has('6.1')) try { tg.HapticFeedback.impactOccurred(k); } catch {} };
if (inTg) {
  tg.ready(); tg.expand();
  try { if (has('6.1')) { tg.setHeaderColor('#ffffff'); tg.setBackgroundColor('#1c161e'); } } catch {}
  const n = tg.initDataUnsafe?.user?.first_name;
  if (n) { $('hi').textContent = n + ', привет!'; $('hi').hidden = false; }
}
const openLink = url => {
  if (inTg) return url.startsWith('https://t.me/') ? tg.openTelegramLink(url) : tg.openLink(url);
  window.open(url, '_blank', 'noopener');
};
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^=http]');
  if (a && inTg) { e.preventDefault(); openLink(a.href); }
});
const share = text => openLink('https://t.me/share/url?url=' + encodeURIComponent(APP) + '&text=' + encodeURIComponent(text));

/* Память: в браузере и, если открыто в Telegram, в облаке Telegram */
const load = (k, cb) => {
  let v = null;
  try { v = localStorage.getItem('yall-' + k); } catch {}
  if (v !== null) cb(v);
  if (has('6.9')) try { tg.CloudStorage.getItem(k, (err, c) => { if (!err && c) cb(c); }); } catch {}
};
const save = (k, v) => {
  try { localStorage.setItem('yall-' + k, v); } catch {}
  if (has('6.9')) try { tg.CloudStorage.setItem(k, String(v)); } catch {}
};

/* ---------- Кошка ---------- */
let pats = 0, ac;
const plural = (n, a, b, c) => n % 10 === 1 && n % 100 !== 11 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 11 || n % 100 > 14) ? b : c;
const moods = [[1, 'ещё!'], [5, 'мур'], [15, 'мур-мур-мур'], [40, 'ей очень нравится'], [100, 'теперь ты её человек'], [300, 'а хлеб будет?']];
const showPats = () => {
  if (!pats) return;
  const m = moods.filter(x => pats >= x[0]).pop()[1];
  $('pats').textContent = `Кошку погладили ${pats} ${plural(pats, 'раз', 'раза', 'раз')}: ${m}`;
};
load('pats', v => { pats = Math.max(pats, +v || 0); showPats(); });

const purr = () => {
  if (playing) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    const t = ac.currentTime, len = ac.sampleRate, buf = ac.createBuffer(1, len, len), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (0.55 + 0.45 * Math.sin(i / len * 2 * Math.PI * 25));
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = buf; f.type = 'lowpass'; f.frequency.value = 170;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.7, t + 0.12); g.gain.linearRampToValueAtTime(0, t + 0.95);
    s.connect(f).connect(g).connect(ac.destination); s.start(t); s.stop(t + 1);
  } catch {}
};
let lastPurr = 0;
$('pat').onclick = e => {
  const b = $('pat'), r = b.getBoundingClientRect();
  const x = e.detail ? e.clientX - r.left : r.width / 2, y = e.detail ? e.clientY - r.top : r.height * .3;
  b.classList.remove('on'); void b.offsetWidth; b.classList.add('on');
  const s = document.createElement('span');
  s.className = 'fx'; s.innerHTML = icon('paw');
  s.style.cssText = `left:${x}px;top:${y}px;--r:${Math.random() * 60 - 30}deg;--dx:${Math.random() * 70 - 35}px`;
  s.onanimationend = () => s.remove();
  b.append(s);
  pats++; save('pats', pats); showPats(); buzz('soft');
  if (Date.now() - lastPurr > 700) { lastPurr = Date.now(); purr(); }
};

/* ---------- Музыка ---------- */
const ALL = Object.values(SONGS).flat();
let tab = 'Всё', queue = ALL, cur = 0, player = null, ready = false, playing = false, wanted = false, shuffle = false, open = false, fails = 0, hint = 0, drag = false;
const thumb = (id, q = 'mqdefault') => `https://i.ytimg.com/vi/${id}/${q}.jpg`;
const song = () => queue[cur];
const setIcon = (el, n) => el.querySelector('use').setAttribute('href', '#i-' + n);

const drawTabs = () => {
  $('tabs').innerHTML = ['Всё', ...Object.keys(SONGS)].map(k => `<button aria-pressed="${k === tab}">${esc(k)}</button>`).join('');
};
const drawList = () => {
  const items = tab === 'Всё' ? ALL : SONGS[tab], n = open ? items.length : 7, now = song();
  $('list').innerHTML = items.slice(0, n).map((s, i) =>
    `<li><button data-i="${i}" class="${s === now ? 'cur' : ''}"><img src="${thumb(s[2])}" alt="" loading="lazy"><div><b>${esc(s[0])}</b><span>${esc(s[1])}</span></div><i><u></u></i></button></li>`).join('');
  $('more').hidden = items.length <= 7;
  $('more').textContent = open ? 'Свернуть' : `Показать ещё ${items.length - 7}`;
};
const drawNow = () => {
  const [t, a, id] = song();
  $('nt').textContent = $('mt').textContent = t;
  $('na').textContent = $('ma').textContent = a;
  $('art').src = thumb(id, 'hqdefault');
  $('ytm').href = 'https://music.youtube.com/watch?v=' + id;
  document.querySelectorAll('#list button').forEach(b => b.classList.toggle('cur', (tab === 'Всё' ? ALL : SONGS[tab])[b.dataset.i] === song()));
};
const setPlaying = p => {
  playing = p;
  document.body.classList.toggle('playing', p);
  for (const b of [$('play'), $('mplay')]) { setIcon(b, p ? 'pause' : 'play'); b.setAttribute('aria-label', p ? 'Пауза' : 'Играть'); }
  drawMini();
};

const boot = () => {
  if (player || boot.on) return;
  boot.on = true;
  const s = document.createElement('script');
  s.src = 'https://www.youtube.com/iframe_api';
  s.onerror = () => { boot.on = false; $('note').textContent = 'YouTube не загрузился. Проверь интернет и нажми ещё раз.'; };
  window.onYouTubeIframeAPIReady = () => {
    player = new YT.Player('yt', {
      videoId: song()[2], width: '100%', height: '100%',
      playerVars: { playsinline: 1, rel: 0, origin: location.origin },
      events: {
        onReady: () => { ready = true; if (wanted) start(); },
        onStateChange: e => {
          if (e.data === 1) { fails = 0; clearTimeout(hint); $('note').textContent = ''; $('cover').hidden = true; }
          if (e.data === 0) return step(1);
          setPlaying(e.data === 1 || (e.data === 3 && playing));
        },
        onError: () => {
          const s = song();
          if (s[3] && !s.alt) { s.alt = true; s[2] = s[3]; drawNow(); return start(); }
          if (++fails > 4) { setPlaying(false); $('note').textContent = 'Здесь песни не включаются. Открой их в YouTube Music, кнопка справа.'; return; }
          step(1);
        },
      },
    });
  };
  document.head.append(s);
};
const start = () => {
  wanted = true;
  if (!ready) return boot();
  $('cover').hidden = true;
  player.loadVideoById(song()[2]);
  clearTimeout(hint);
  hint = setTimeout(() => { if (!playing) $('note').textContent = 'Телефон не даёт включить звук сам. Нажми на видео один раз.'; }, 3500);
};
const step = d => {
  if (shuffle && d > 0 && queue.length > 1) { let n; do n = Math.floor(Math.random() * queue.length); while (n === cur); cur = n; }
  else cur = (cur + d + queue.length) % queue.length;
  drawNow(); start();
};
const toggle = () => {
  buzz();
  if (!ready || !$('cover').hidden) return start();
  playing ? player.pauseVideo() : player.playVideo();
};

$('tabs').onclick = e => { const b = e.target.closest('button'); if (!b) return; tab = b.textContent; open = false; drawTabs(); drawList(); };
$('list').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  queue = tab === 'Всё' ? ALL : SONGS[tab]; cur = +b.dataset.i; fails = 0;
  drawNow(); start(); buzz();
};
$('more').onclick = () => { open = !open; drawList(); if (!open) $('tabs').scrollIntoView({ block: 'start' }); };
$('cover').onclick = $('play').onclick = $('mplay').onclick = toggle;
$('next').onclick = $('mnext').onclick = () => { fails = 0; step(1); };
$('prev').onclick = () => { fails = 0; step(-1); };
$('shuf').onclick = () => { shuffle = !shuffle; $('shuf').setAttribute('aria-pressed', shuffle); buzz(); };
const seekPaint = () => $('seek').style.setProperty('--p', $('seek').value / 10 + '%');
$('seek').oninput = () => { drag = true; seekPaint(); };
$('seek').onchange = () => { drag = false; if (ready && player.getDuration) player.seekTo(player.getDuration() * $('seek').value / 1000, true); };
setInterval(() => {
  if (!playing || drag || !player?.getDuration) return;
  const d = player.getDuration(); if (d) { $('seek').value = player.getCurrentTime() / d * 1000; seekPaint(); }
}, 500);

/* Плеер загружается заранее, когда до музыки остаётся один экран */
let musicSeen = false;
const drawMini = () => { $('mini').hidden = musicSeen || !(playing || (ready && $('cover').hidden)); };
new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) boot(); }, { rootMargin: '300px' }).observe($('music'));
new IntersectionObserver(es => { musicSeen = es[0].isIntersecting; drawMini(); }).observe(document.querySelector('.slice'));

/* ---------- Коты ---------- */
const FUR = { black: ['#6b5672', '#4e3d55', '#9a83a1'], ginger: ['#e08a3c', '#b9641f', '#fbdcae'], white: ['#f7f1ec', '#d5c8c6', '#ffffff'], grey: ['#8d8796', '#6a6475', '#d9d4de'], cream: ['#ecc893', '#cfa066', '#fff0d3'], rose: ['#ee9aa5', '#cf6f80', '#ffe1e2'] };
const FURN = { black: 'Чёрный', ginger: 'Рыжий', white: 'Белый', grey: 'Серый', cream: 'Кремовый', rose: 'Розовый' };
const ACC = { none: 'Ничего', bread: 'Хлеб', phones: 'Наушники', bow: 'Бантик' };
const HATS = {
  none: '', bow: '<path d="M60 22 40 11c-4-2-7 1-6 5l3 15c1 4 5 5 8 3zM60 22l20-11c4-2 7 1 6 5l-3 15c-1 4-5 5-8 3z" fill="#e84a64"/><circle cx="60" cy="23" r="6" fill="#a81f38"/>',
  bread: '<path d="M36 26c-7-3-7-15 4-16h40c11 1 11 13 4 16v5H36z" fill="#f8e4bf" stroke="#b8732f" stroke-width="4.500" stroke-linejoin="round"/>',
  phones: '<path d="M19 52C15 4 105 4 101 52" fill="none" stroke="#b5243f" stroke-width="7"/><rect x="11" y="42" width="15" height="26" rx="7.500" fill="#e84a64"/><rect x="94" y="42" width="15" height="26" rx="7.500" fill="#e84a64"/>',
};
const cat = (fur, acc) => {
  const [c, d, l] = FUR[fur] || FUR.black;
  const eye = x => `<ellipse cx="${x}" cy="52" rx="8" ry="9.500" fill="#fff"/><ellipse cx="${x}" cy="53" rx="6" ry="8" fill="#c22e4a"/><ellipse cx="${x}" cy="53" rx="2.600" ry="5" fill="#2a0a12"/><circle cx="${x + 2.500}" cy="49" r="2.300" fill="#fff"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 132" width="120" height="132" aria-hidden="true">
<path d="M84 121c30 6 36-22 22-40" fill="none" stroke="${d}" stroke-width="11" stroke-linecap="round"/>
<path d="M28 132c-5-38 10-60 32-60s37 22 32 60z" fill="${c}"/><path d="M74 75c14 9 21 29 18 57H78c4-22 3-42-4-57z" fill="${d}"/>
<path d="M44 132c-3-22 4-36 16-36s19 14 16 36z" fill="${l}"/>
<path d="M21 52 18 11c0-5 5-7 8-3l19 18h30L94 8c3-4 8-2 8 3l-3 41z" fill="${c}"/>
<path d="m27 33-1-14 12 11zM93 33l1-14-12 11z" fill="#f3a3ab"/>
<ellipse cx="60" cy="53" rx="42" ry="31" fill="${c}"/>
${eye(42)}${eye(78)}
<ellipse cx="29" cy="65" rx="7" ry="4" fill="#ef7f8b" opacity=".75"/><ellipse cx="91" cy="65" rx="7" ry="4" fill="#ef7f8b" opacity=".75"/>
<path d="M57 62h6l-3 3.500z" fill="#ef7f8b"/><path d="M52 68c2 4 7 4 8-1 1 5 6 5 8 1" fill="none" stroke="${fur === 'black' ? '#efb2b8' : '#4a1b26'}" stroke-width="2.400" stroke-linecap="round"/>
<ellipse cx="47" cy="127" rx="10" ry="6.500" fill="${c}"/><ellipse cx="73" cy="127" rx="10" ry="6.500" fill="${c}"/>${HATS[acc] || ''}</svg>`;
};
const pillow = `<svg viewBox="0 0 120 132" aria-hidden="true"><path d="M16 112c-6-10 0-20 12-18 20 3 44 3 64 0 12-2 18 8 12 18 5 9 0 20-12 19-22-2-42-2-64 0-12 1-17-10-12-19z" fill="#8d3150"/><path d="M28 94c20 3 44 3 64 0 12-2 18 8 12 18-24-7-62-7-88 0-6-10 0-20 12-18z" fill="#b34a68"/><path d="M60 62v22M49 73h22" stroke="#f7b9bb" stroke-width="5" stroke-linecap="round"/></svg>`;

let mine = null;
load('cat', v => { try { mine = JSON.parse(v); drawShelf(); } catch {} });
function drawShelf() {
  const seats = [{ name: 'Yall', fur: 'black', acc: 'bread', say: 'Это моя полка. Но места хватит всем.' }, ...FRIENDS];
  if (mine) seats.push({ ...mine, me: true });
  const total = Math.max(6, Math.ceil((seats.length + 1) / 6) * 6);
  $('shelf').innerHTML = Array.from({ length: total }, (_, i) => {
    const s = seats[i];
    return s ? `<button data-i="${i}">${cat(s.fur, s.acc)}<span>${esc(s.name)}</span></button>` : `<button class="free">${pillow}<span>Свободно</span></button>`;
  }).join('');
  $('shelf').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    buzz();
    const s = seats[b.dataset.i];
    if (!s) return edit();
    $('say').textContent = `${s.name}: «${s.say || 'Мяу'}»`;
    if (s.me) edit();
  };
}
const form = () => ({
  name: $('cname').value.trim() || 'Гость', fur: document.querySelector('[name=fur]:checked').value,
  acc: document.querySelector('[name=acc]:checked').value, say: $('csay').value.trim() || 'Мяу',
});
const preview = () => { const f = form(); $('pre').innerHTML = cat(f.fur, f.acc); };
$('furs').insertAdjacentHTML('beforeend', Object.keys(FUR).map(k => `<label><input type="radio" name="fur" value="${k}" aria-label="${FURN[k]}"><span style="background:${FUR[k][0]}"></span></label>`).join(''));
$('accs').insertAdjacentHTML('beforeend', Object.keys(ACC).map(k => `<label><input type="radio" name="acc" value="${k}"><span>${ACC[k]}</span></label>`).join(''));
const closeMaker = () => { $('maker').close(); };
function edit() {
  const m = mine || { name: tg?.initDataUnsafe?.user?.first_name?.slice(0, 16) || '', fur: 'ginger', acc: 'phones', say: '' };
  $('cname').value = m.name; $('csay').value = m.say === 'Мяу' ? '' : m.say;
  document.querySelector(`[name=fur][value=${m.fur in FUR ? m.fur : 'ginger'}]`).checked = true;
  document.querySelector(`[name=acc][value=${m.acc in ACC ? m.acc : 'none'}]`).checked = true;
  preview(); $('maker').showModal();
  if (has('6.1')) { tg.BackButton.show(); tg.BackButton.onClick(closeMaker); }
}
$('maker').onclose = () => { if (has('6.1')) { tg.BackButton.offClick(closeMaker); tg.BackButton.hide(); } };
$('maker').onclick = e => { if (e.target === $('maker')) closeMaker(); };
$('mform').oninput = preview;
$('mform').onsubmit = e => { e.preventDefault(); sit(); };
const sit = () => { mine = form(); save('cat', JSON.stringify(mine)); drawShelf(); $('say').textContent = `${mine.name}: «${mine.say}»`; closeMaker(); buzz('medium'); };
$('sit').onclick = sit;
$('shut').onclick = closeMaker;
$('ask').onclick = () => {
  sit();
  const q = s => "'" + s.replace(/[\\']/g, '\\$&') + "'";
  share(`Хочу место на полке yall.txt!\n${mine.name}: ${FURN[mine.fur].toLowerCase()} кот, на голове: ${ACC[mine.acc].toLowerCase()}. Говорит: «${mine.say}»\n\n{ name: ${q(mine.name)}, fur: '${mine.fur}', acc: '${mine.acc}', say: ${q(mine.say)} },`);
};

/* ---------- Тостер ---------- */
let fate = -1, frying = false;
const newFate = () => { let n; do n = Math.floor(Math.random() * TOASTS.length); while (n === fate); fate = n; $('fate').textContent = TOASTS[n]; };
newFate();
$('pop').onclick = $('toaster').onclick = () => {
  if (frying) return;
  frying = true; $('toaster').classList.add('down'); buzz();
  setTimeout(newFate, 500);
  setTimeout(() => { $('toaster').classList.remove('down'); frying = false; buzz('heavy'); }, 1100);
};
$('send').onclick = () => share('Тостер из yall.txt предсказал: ' + TOASTS[fate]);

/* ---------- Тостопад ---------- */
const cv = $('cv'), cx = cv.getContext('2d'), H = 440;
let W = 0, best = 0, g = null, keys = 0;
const pic = svg => { const i = new Image(); i.src = 'data:image/svg+xml,' + encodeURIComponent(svg); i.onload = () => { if (!g) paint(); }; return i; };
const slice = (crumb, crust, face) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="96" height="96"><path d="M13 5h22c7 0 10 4 10 8 0 3-2 6-5 7v20c0 2-1 3-3 3H11c-2 0-3-1-3-3V20c-3-1-5-4-5-7 0-4 3-8 10-8z" fill="${crumb}" stroke="${crust}" stroke-width="4"/>${face}</svg>`;
const IMG = {
  cat: pic(cat('black', 'none')),
  good: pic(slice('#f8e4bf', '#b8732f', '<circle cx="18" cy="25" r="2" fill="#7a4a22"/><circle cx="30" cy="25" r="2" fill="#7a4a22"/><path d="M21 30c2 2 4 2 6 0" stroke="#7a4a22" stroke-width="2" fill="none" stroke-linecap="round"/>')),
  bad: pic(slice('#4a3d3a', '#8a2a2a', '<path d="m15 22 5 5m0-5-5 5m13-5 5 5m0-5-5 5M20 34h8" stroke="#ff7a6b" stroke-width="2.400" stroke-linecap="round"/>')),
  fish: pic('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="96" height="96"><path d="M4 24c8-14 22-14 30-3l9-8c2-1 3 0 3 2l-3 9 3 9c0 2-1 3-3 2l-9-8C26 38 12 38 4 24z" fill="#f59aa8"/><path d="M20 15c4 5 4 13 0 18" stroke="#c25068" stroke-width="2.500" fill="none"/><circle cx="12" cy="22" r="2.400" fill="#3a1020"/></svg>'),
};
const stars = Array.from({ length: 34 }, (_, i) => [(i * 0.618) % 1, (i * i * 0.137) % 1 * .8, i % 3 ? 1.300 : 2.200]);
const fit = () => { const r = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; cv.width = W * r; cv.height = H * r; cx.setTransform(r, 0, 0, r, 0, 0); if (!g) paint(); };
function paint() {
  cx.fillStyle = '#120d14'; cx.fillRect(0, 0, W, H);
  cx.fillStyle = '#f7b9bb'; for (const [x, y, r] of stars) { cx.beginPath(); cx.arc(x * W, y * H, r, 0, 7); cx.fill(); }
  cx.fillStyle = '#f8e4bf'; cx.beginPath(); cx.arc(W - 70, 96, 30, 0, 7); cx.fill();
  cx.fillStyle = '#120d14'; cx.beginPath(); cx.arc(W - 82, 88, 26, 0, 7); cx.fill();
  cx.fillStyle = '#b8732f'; cx.fillRect(0, H - 26, W, 26); cx.fillStyle = '#f0bd6d'; cx.fillRect(0, H - 26, W, 5);
  const list = g ? g.items : [{ k: 'good', x: W * .24, y: 110, a: -.3 }, { k: 'fish', x: W * .5, y: 70, a: .2 }, { k: 'good', x: W * .88, y: 330, a: .35 }, { k: 'good', x: W * .13, y: 300, a: .2 }];
  for (const i of list) { cx.save(); cx.translate(i.x, i.y); cx.rotate(i.a); cx.drawImage(IMG[i.k], -23, -23, 46, 46); cx.restore(); }
  const x = g ? g.x : W / 2, sq = g ? Math.max(0, g.sq) : 0;
  cx.save(); cx.translate(x, H - 24); cx.scale(1 + sq * .18, 1 - sq * .18); cx.drawImage(IMG.cat, -46, -101, 92, 101); cx.restore();
}
const hud = () => { $('score').textContent = g.score; $('lives').innerHTML = [0, 1, 2].map(i => `<svg viewBox="0 0 24 24" class="${i < g.lives ? '' : 'off'}"><use href="#i-paw"/></svg>`).join(''); };
const hurt = () => { g.lives--; buzz('heavy'); hud(); if (g.lives < 1) end(); };
function frame(now) {
  if (!g) return;
  const dt = Math.min(.04, (now - g.last) / 1000); g.last = now; g.t += dt; g.sq -= dt * 6;
  if (keys) g.to = Math.max(40, Math.min(W - 40, g.to + keys * 460 * dt));
  g.x += (g.to - g.x) * Math.min(1, dt * 16);
  if ((g.wait -= dt) < 0) {
    const r = Math.random();
    g.items.push({ k: r < .06 ? 'fish' : r < .06 + Math.min(.34, .12 + g.t * .004) ? 'bad' : 'good', x: 34 + Math.random() * (W - 68), y: -26, a: Math.random() * 6, w: Math.random() * 4 - 2 });
    g.wait = Math.max(.4, 1 - g.t * .011);
  }
  const v = Math.min(400, 150 + g.t * 4.500);
  for (const i of [...g.items]) {
    i.y += v * dt; i.a += i.w * dt;
    const hit = i.y > H - 122 && i.y < H - 40 && Math.abs(i.x - g.x) < 50;
    if (!hit && i.y < H - 34) continue;
    g.items.splice(g.items.indexOf(i), 1);
    if (hit) { g.sq = 1; if (i.k === 'bad') hurt(); else { g.score += i.k === 'fish' ? 5 : 1; buzz(); hud(); } }
    else if (i.k === 'good') hurt();
    if (!g) return;
  }
  paint(); requestAnimationFrame(frame);
}
function end() {
  const s = g.score, rec = s > best;
  if (rec) { best = s; save('best', best); }
  paint(); g = null; $('field').classList.remove('run');
  if (has('7.7')) tg.enableVerticalSwipes();
  $('res').textContent = `${s} ${plural(s, 'очко', 'очка', 'очков')}`;
  $('best').textContent = rec ? 'Новый рекорд!' : `Рекорд: ${best}`;
  $('go').textContent = 'Ещё раз'; $('brag').hidden = !s; end.score = s;
}
$('go').onclick = () => {
  g = { x: W / 2, to: W / 2, items: [], score: 0, lives: 3, t: 0, sq: 0, wait: .4, last: performance.now() };
  $('field').classList.add('run'); hud(); $('field').scrollIntoView({ block: 'center' });
  if (has('7.7')) tg.disableVerticalSwipes();
  requestAnimationFrame(frame);
};
$('brag').onclick = () => share(`У меня ${end.score} ${plural(end.score, 'очко', 'очка', 'очков')} в Тостопаде. Побьёшь?`);
const aim = e => { if (g) g.to = Math.max(40, Math.min(W - 40, e.clientX - cv.getBoundingClientRect().left)); };
cv.onpointermove = aim; cv.onpointerdown = aim;
addEventListener('keydown', e => { if (g && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { keys = e.key === 'ArrowLeft' ? -1 : 1; e.preventDefault(); } });
addEventListener('keyup', e => { if (e.key.startsWith('Arrow')) keys = 0; });
load('best', v => { best = Math.max(best, +v || 0); if (best && !g) $('best').textContent = `Рекорд: ${best}`; });
new ResizeObserver(fit).observe(cv);

/* ---------- Навигация ---------- */
const links = [...document.querySelectorAll('#dock a')];
const spy = () => {
  const mid = innerHeight * .4;
  const now = links.filter(a => document.querySelector(a.hash).getBoundingClientRect().top <= mid).pop() || links[0];
  links.forEach(a => a === now ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
};
addEventListener('scroll', spy, { passive: true });

drawTabs(); drawNow(); drawList(); drawShelf(); spy();
