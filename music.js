'use strict';
/* Музыка: целые треки играет SoundCloud из официальных аккаунтов, остальное - официальные отрывки */
const scLib = (() => { let p; return () => p ||= script('https://w.soundcloud.com/player/api.js').catch(e => { p = null; throw e; }); })();
const scUrl = (id, auto) => 'https://w.soundcloud.com/player/?url=' + encodeURIComponent('https://api.soundcloud.com/tracks/' + id) + `&auto_play=${auto}&hide_related=true&show_comments=false&show_reposts=false&show_teaser=false&visual=false&color=%23b5243f`;
const scFrame = (id, auto) => { const f = document.createElement('iframe'); f.allow = 'autoplay'; f.title = 'Плеер SoundCloud'; f.src = scUrl(id, auto); return f; };

const Music = (() => {
  const ALL = Object.values(SONGS).flat(), FULL = ALL.filter(s => s.sc), PLAY = ALL.filter(s => s.sc || s.p);
  const art = (s, n = 300) => s.c ? s.c + `${n}x${n}bb.jpg` : `https://i.ytimg.com/vi/${s.y}/hqdefault.jpg`;
  let liked = new Set(), tab = 'Целиком', queue = FULL, cur = FULL[new Date().getDate() % FULL.length], on = false, begun = false, shuffle = false, drag = false;
  let W = null, wReady = false, pos = 0, dur = 0, tapT = 0, fails = 0;
  const au = new Audio(); au.preload = 'none';
  const lists = () => ({ 'Целиком': FULL, ...(liked.size ? { 'Любимые': PLAY.filter(s => liked.has(s.y)) } : {}), ...SONGS });
  const full = () => !!cur.sc;

  const draw = () => {
    for (const i of ['nt', 'mt', 'htitle']) $(i).textContent = cur.t;
    for (const i of ['na', 'ma', 'hartist']) $(i).textContent = cur.a;
    $('cover').src = art(cur, 600); $('mc').src = $('hcover').src = art(cur, 300);
    $('hlabel').textContent = begun ? 'Сейчас играет' : 'Песня дня';
    $('src').textContent = full() ? 'Целиком, SoundCloud' : cur.p ? 'Отрывок 30 секунд, Apple Music' : 'Только по ссылке';
    $('src').href = full() ? 'https://soundcloud.com/' : cur.ap || 'https://music.youtube.com/watch?v=' + cur.y;
    $('oy').href = 'https://music.youtube.com/watch?v=' + cur.y;
    $('oa').hidden = !cur.ap; if (cur.ap) $('oa').href = cur.ap;
    $('ox').href = 'https://music.yandex.ru/search?text=' + encodeURIComponent(cur.a + ' ' + cur.t);
    $('together').hidden = !full();
    $('heart').setAttribute('aria-pressed', liked.has(cur.y));
    $$('#grid button').forEach(b => b.classList.toggle('cur', b.dataset.y === cur.y));
  };
  const state = p => {
    on = p; document.body.classList.toggle('playing', p);
    for (const b of ['play', 'mplay', 'hplay']) { setIcon($(b), p ? 'pause' : 'play'); $(b).setAttribute('aria-label', p ? 'Пауза' : 'Играть'); }
    $('mini').hidden = !begun || view === 'music' || view === 'cinema';
    document.body.classList.toggle('hasmini', !$('mini').hidden);
  };
  const drawTabs = () => { $('tabs').innerHTML = Object.keys(lists()).map(k => `<button aria-pressed="${k === tab}">${esc(k)}</button>`).join(''); };
  const drawGrid = () => {
    const L = lists()[tab] || FULL;
    $('libhint').textContent = tab === 'Целиком' ? 'Официальные треки самих артистов, без рекламы.' : 'Где нет значка «30 с», песня играет целиком.';
    $('grid').innerHTML = L.map(s => `<button data-y="${s.y}" class="${s === cur ? 'cur' : ''}"><span class="pic"><img src="${art(s)}" alt="" loading="lazy" width="300" height="300">${s.sc ? '' : `<em>${s.p ? '30 с' : 'ссылка'}</em>`}<i><u></u></i></span><b>${esc(s.t)}</b><span>${esc(s.a)}</span></button>`).join('');
  };
  const paint = () => {
    if (drag) return;
    $('seek').value = dur ? pos / dur * 1000 : 0; $('seek').style.setProperty('--p', $('seek').value / 10 + '%');
    $('tc').textContent = clock(pos); $('td').textContent = clock(dur);
  };
  const need = show => { $('tap').hidden = !show; $('scbox').classList.toggle('show', show); if (show && view !== 'music') { go('music'); } };

  const widget = async () => {
    await scLib();
    if (W) return W;
    const f = scFrame(cur.sc, true); $('scbox').append(f);
    W = SC.Widget(f); const E = SC.Widget.Events;
    W.bind(E.READY, () => { wReady = true; if (full() && begun) W.play(); });
    W.bind(E.PLAY, () => { if (!full()) return W.pause(); fails = 0; clearTimeout(tapT); need(false); state(true); W.getDuration(d => { dur = d / 1000; paint(); }); W.getCurrentSound(s => { if (s?.permalink_url && full()) $('src').href = s.permalink_url; }); });
    W.bind(E.PAUSE, () => { if (full()) state(false); });
    W.bind(E.FINISH, () => { if (full()) step(1); });
    W.bind(E.PLAY_PROGRESS, e => { if (full()) { pos = e.currentPosition / 1000; paint(); } });
    W.bind(E.ERROR, () => { if (full()) miss(); });
    return W;
  };
  const miss = () => {
    clearTimeout(tapT);
    if (++fails > 3) { state(false); return snack('Музыка не загружается. Проверь интернет.'); }
    step(1);
  };
  const start = async s => {
    if (s) cur = s;
    if (!cur.sc && !cur.p) { openLink('https://music.youtube.com/watch?v=' + cur.y); return; }
    begun = true; pos = dur = 0; draw(); paint(); clearTimeout(tapT); need(false);
    window.Cinema?.hold();
    if (full()) {
      au.pause();
      try {
        const had = !!W; await widget();
        if (had && wReady) W.load('https://api.soundcloud.com/tracks/' + cur.sc, { auto_play: true, hide_related: true, show_comments: false, show_teaser: false, callback: () => { if (full()) W.play(); } });
        state(true);
        tapT = setTimeout(() => { if (pos < .1 && full()) { state(false); need(true); } }, 7000);
      } catch { snack('SoundCloud не открылся. Включаю отрывок.'); if (cur.p) preview(); else miss(); }
    } else preview();
  };
  const preview = () => { if (W && wReady) W.pause(); au.src = cur.p; au.play().then(() => { fails = 0; state(true); }).catch(e => { if (e.name !== 'AbortError') miss(); }); };
  au.ontimeupdate = () => { if (!full()) { pos = au.currentTime; dur = au.duration || 30; paint(); } };
  au.onended = () => step(1);
  au.onpause = () => { if (!full() && !au.ended) state(false); };
  const pause = () => { if (!on) return; full() ? W?.pause() : au.pause(); state(false); };
  const toggle = () => {
    buzz();
    if (!begun) return start();
    if (on) return pause();
    window.Cinema?.hold();
    if (full()) { if (!wReady) return start(); W.play(); } else au.play().catch(() => {});
    state(true);
  };
  const step = d => {
    const q = queue.filter(s => s.sc || s.p); let i = q.indexOf(cur);
    if (shuffle && d > 0 && q.length > 1) { let n; do n = Math.floor(Math.random() * q.length); while (n === i); i = n; } else i = (i + d + q.length) % q.length;
    start(q[i]);
  };

  $('tabs').onclick = e => { const b = e.target.closest('button'); if (b) { tab = b.textContent; drawTabs(); drawGrid(); buzz('soft'); } };
  $('grid').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    const L = lists()[tab], s = L.find(x => x.y === b.dataset.y);
    if (s === cur && begun) return toggle();
    queue = L; fails = 0; start(s);
  };
  $('play').onclick = $('mplay').onclick = $('hplay').onclick = toggle;
  $('next').onclick = $('mnext').onclick = () => { fails = 0; step(1); };
  $('prev').onclick = () => { fails = 0; step(-1); };
  $('shuf').onclick = () => { shuffle = !shuffle; $('shuf').setAttribute('aria-pressed', shuffle); buzz(); };
  $('heart').onclick = () => { liked.has(cur.y) ? liked.delete(cur.y) : liked.add(cur.y); save('liked', [...liked].join(',')); if (tab === 'Любимые' && !liked.size) tab = 'Целиком'; draw(); drawTabs(); if (tab === 'Любимые') drawGrid(); buzz(); };
  $('seek').oninput = () => { drag = true; $('seek').style.setProperty('--p', $('seek').value / 10 + '%'); $('tc').textContent = clock(dur * $('seek').value / 1000); };
  $('seek').onchange = () => { drag = false; pos = dur * $('seek').value / 1000; if (!begun) return; full() ? W?.seekTo(pos * 1000) : au.currentTime = pos; };
  $('mopen').onclick = () => go('music');
  $('hmusic').onclick = e => { if (!e.target.closest('button')) go('music'); };
  $('together').onclick = () => { pause(); go('cinema'); Cinema.host({ k: 'song', v: cur.y }); };
  load('liked', v => { liked = new Set([...liked, ...v.split(',').filter(Boolean)]); draw(); drawTabs(); });
  when('*', () => state(on));
  drawTabs(); drawGrid(); draw(); paint();
  return { pause, art, find: y => ALL.find(s => s.y === y), FULL, get on() { return on; } };
})();
