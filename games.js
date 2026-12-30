'use strict';
/* Кошка на главной, тостер и Тостопад */
(() => {
  let pats = 0, ac, lastPurr = 0;
  const moods = [[1, 'ещё!'], [5, 'мур'], [15, 'мур-мур-мур'], [40, 'ей очень нравится'], [100, 'теперь ты её человек'], [300, 'а хлеб будет?'], [1000, 'это любовь']];
  const showPats = () => { if (pats) $('pats').textContent = `Кошку погладили ${pats} ${plural(pats, 'раз', 'раза', 'раз')}: ${moods.filter(x => pats >= x[0]).pop()[1]}`; };
  load('pats', v => { pats = Math.max(pats, +v || 0); showPats(); });
  const purr = () => {
    if (Music.on) return;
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
  $('pat').onclick = e => {
    const b = $('pat'), r = b.getBoundingClientRect(), x = e.detail ? e.clientX - r.left : r.width / 2, y = e.detail ? e.clientY - r.top : r.height * .3;
    b.classList.remove('on'); void b.offsetWidth; b.classList.add('on');
    const s = document.createElement('span');
    s.className = 'fx'; s.innerHTML = icon('paw');
    s.style.cssText = `left:${x}px;top:${y}px;--r:${Math.random() * 60 - 30}deg;--dx:${Math.random() * 70 - 35}px`;
    s.onanimationend = () => s.remove(); b.append(s);
    pats++; save('pats', pats); showPats(); buzz('soft');
    if (Date.now() - lastPurr > 700) { lastPurr = Date.now(); purr(); }
  };

  /* Тостер */
  let fate = -1, frying = false;
  const newFate = () => { let n; do n = Math.floor(Math.random() * TOASTS.length); while (n === fate); fate = n; $('fate').textContent = $('hfate').textContent = TOASTS[n]; };
  newFate();
  $('pop').onclick = $('toaster').onclick = () => {
    if (frying) return;
    frying = true; $('toaster').classList.add('down'); buzz();
    setTimeout(newFate, 500);
    setTimeout(() => { $('toaster').classList.remove('down'); frying = false; buzz('heavy'); }, 1100);
  };
  $('sendfate').onclick = () => share('Тостер из yall.txt предсказал: ' + TOASTS[fate]);

  /* Тостопад */
  const cv = $('cv'), cx = cv.getContext('2d');
  let W = 0, H = 0, best = 0, g = null, keys = 0;
  const pic = (svg, cb) => { const i = new Image(); i.src = 'data:image/svg+xml,' + encodeURIComponent(svg); i.onload = () => { if (!g) paint(); }; return i; };
  const slice = (crumb, crust, face) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="96" height="96"><path d="M13 5h22c7 0 10 4 10 8 0 3-2 6-5 7v20c0 2-1 3-3 3H11c-2 0-3-1-3-3V20c-3-1-5-4-5-7 0-4 3-8 10-8z" fill="${crumb}" stroke="${crust}" stroke-width="4"/>${face}</svg>`;
  const GOOD = slice('#f8e4bf', '#b8732f', '<circle cx="18" cy="25" r="2" fill="#7a4a22"/><circle cx="30" cy="25" r="2" fill="#7a4a22"/><path d="M21 30c2 2 4 2 6 0" stroke="#7a4a22" stroke-width="2" fill="none" stroke-linecap="round"/>');
  const IMG = {
    good: pic(GOOD),
    bad: pic(slice('#4a3d3a', '#8a2a2a', '<path d="m15 22 5 5m0-5-5 5m13-5 5 5m0-5-5 5M20 34h8" stroke="#ff7a6b" stroke-width="2.400" stroke-linecap="round"/>')),
    fish: pic('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="96" height="96"><path d="M4 24c8-14 22-14 30-3l9-8c2-1 3 0 3 2l-3 9 3 9c0 2-1 3-3 2l-9-8C26 38 12 38 4 24z" fill="#f59aa8"/><path d="M20 15c4 5 4 13 0 18" stroke="#c25068" stroke-width="2.500" fill="none"/><circle cx="12" cy="22" r="2.400" fill="#3a1020"/></svg>'),
  };
  const dress = () => { IMG.cat = pic(catSvg({ ...(Cats.mine || Cats.YALL), pose: 'sit', item: 'none' })); };
  dress();
  $('hcrumbs').innerHTML = GOOD + GOOD + GOOD;
  const stars = Array.from({ length: 40 }, (_, i) => [(i * 0.618) % 1, (i * i * 0.137) % 1 * .85, i % 3 ? 1.3 : 2.2]);
  const fit = () => { if (!cv.clientWidth) return; const r = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * r; cv.height = H * r; cx.setTransform(r, 0, 0, r, 0, 0); if (!g) paint(); };
  function paint() {
    if (!W) return;
    cx.fillStyle = '#120d14'; cx.fillRect(0, 0, W, H);
    cx.fillStyle = '#f7b9bb'; for (const [x, y, r] of stars) { cx.beginPath(); cx.arc(x * W, y * H, r, 0, 7); cx.fill(); }
    cx.fillStyle = '#f8e4bf'; cx.beginPath(); cx.arc(W - 70, 96, 30, 0, 7); cx.fill();
    cx.fillStyle = '#120d14'; cx.beginPath(); cx.arc(W - 82, 88, 26, 0, 7); cx.fill();
    cx.fillStyle = '#b8732f'; cx.fillRect(0, H - 26, W, 26); cx.fillStyle = '#f0bd6d'; cx.fillRect(0, H - 26, W, 5);
    const list = g ? g.items : [{ k: 'good', x: W * .24, y: H * .24, a: -.3 }, { k: 'fish', x: W * .5, y: H * .15, a: .2 }, { k: 'good', x: W * .88, y: H * .74, a: .35 }, { k: 'good', x: W * .12, y: H * .68, a: .2 }];
    for (const i of list) { cx.save(); cx.translate(i.x, i.y); cx.rotate(i.a); cx.drawImage(IMG[i.k], -23, -23, 46, 46); cx.restore(); }
    const x = g ? g.x : W / 2, sq = g ? Math.max(0, g.sq) : 0;
    cx.save(); cx.translate(x, H - 24); cx.scale(1 + sq * .18, 1 - sq * .18); cx.drawImage(IMG.cat, -46, -101, 92, 101); cx.restore();
  }
  const hud = () => { $('score').textContent = g.score; $('lives').innerHTML = [0, 1, 2].map(i => `<svg class="${i < g.lives ? '' : 'off'}"><use href="#i-paw"/></svg>`).join(''); };
  const hurt = () => { g.lives--; buzz('heavy'); hud(); if (g.lives < 1) end(); };
  function frame(now) {
    if (!g) return;
    const dt = Math.min(.04, (now - g.last) / 1000); g.last = now; g.t += dt; g.sq -= dt * 6;
    if (keys) g.to = clamp(g.to + keys * 460 * dt, 40, W - 40);
    g.x += (g.to - g.x) * Math.min(1, dt * 16);
    if ((g.wait -= dt) < 0) {
      const r = Math.random();
      g.items.push({ k: r < .06 ? 'fish' : r < .06 + Math.min(.34, .12 + g.t * .004) ? 'bad' : 'good', x: 34 + Math.random() * (W - 68), y: -26, a: Math.random() * 6, w: Math.random() * 4 - 2 });
      g.wait = Math.max(.4, 1 - g.t * .011);
    }
    const v = Math.min(400, 150 + g.t * 4.5);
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
  const showBest = () => { $('hbest').textContent = best ? `Рекорд ${best}` : 'Поймай хлеб'; };
  function end() {
    const s = g.score, rec = s > best;
    if (rec) { best = s; save('best', best); showBest(); }
    paint(); g = null; $('field').classList.remove('run');
    if (has('7.7')) tg.enableVerticalSwipes();
    $('res').textContent = `${s} ${plural(s, 'очко', 'очка', 'очков')}`;
    $('best').textContent = rec ? 'Новый рекорд!' : `Рекорд: ${best}`;
    $('goplay').textContent = 'Ещё раз'; $('brag').hidden = !s; end.score = s;
  }
  $('goplay').onclick = () => {
    g = { x: W / 2, to: W / 2, items: [], score: 0, lives: 3, t: 0, sq: 0, wait: .4, last: performance.now() };
    $('field').classList.add('run'); hud(); $('field').scrollIntoView({ block: 'center' });
    if (has('7.7')) tg.disableVerticalSwipes();
    requestAnimationFrame(frame);
  };
  $('brag').onclick = () => share(`У меня ${end.score} ${plural(end.score, 'очко', 'очка', 'очков')} в Тостопаде. Побьёшь?`);
  const aim = e => { if (g) g.to = clamp(e.clientX - cv.getBoundingClientRect().left, 40, W - 40); };
  cv.onpointermove = aim; cv.onpointerdown = aim;
  addEventListener('keydown', e => { if (g && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { keys = e.key === 'ArrowLeft' ? -1 : 1; e.preventDefault(); } });
  addEventListener('keyup', e => { if (e.key.startsWith('Arrow')) keys = 0; });
  load('best', v => { best = Math.max(best, +v || 0); showBest(); if (best && !g) $('best').textContent = `Рекорд: ${best}`; });
  new ResizeObserver(fit).observe(cv);

  let tab = 'fall';
  const pickTab = t => { tab = t; $$('#gtabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.tab === t)); $('g-fall').classList.toggle('on', t === 'fall'); $('g-toaster').classList.toggle('on', t === 'toaster'); };
  $('gtabs').onclick = e => { const b = e.target.closest('button'); if (b) { pickTab(b.dataset.tab); buzz('soft'); } };
  when('games', t => { if (!g) dress(); pickTab(t || tab); });
  when('*', v => { if (v !== 'games' && g) end(); });
  pickTab(tab);
})();
