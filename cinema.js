'use strict';
/* Кинозал: одно общее окно. Любой в комнате ставит паузу, мотает и выбирает видео, у остальных
   повторяется то же самое. Новое видео стартует, когда загрузилось у всех: если у кого-то площадка
   крутит рекламу, комната её переждёт и начнёт с одной секунды. Сообщения зашифрованы кодом комнаты. */
const Cinema = window.Cinema = (() => {
  const WIKI = 'https://upload.wikimedia.org/wikipedia/commons/', ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', EMO = ['😹', '❤️', '🍞', '😱', '👏', '😭'];
  const NOAD = { film: 'Без рекламы', song: 'Без рекламы', link: 'Без рекламы', file: 'Без рекламы' }, SITE = { yt: 'YouTube', vk: 'VK Видео', rt: 'Rutube', vm: 'Vimeo' };
  const sid = Array.from(crypto.getRandomValues(new Uint8Array(6)), b => b.toString(16).padStart(2, '0')).join('');
  const now = () => Date.now(), files = new Map();
  let code = '', topic = '', key = null, S = null, A = null, mates = new Map(), off = new Map(), timers = [];
  let ready = false, held = false, blocked = false, base = null, waitFrom = 0, lastSeek = 0, lastPlay = 0, prevPos = 0, moved = 0, quiet = 0, drag = false, broken = '', mount = 0, lead = .15;
  const empty = () => ({ q: 0, by: '', src: null, p: false, t: 0, at: now(), w: 0, l: [] });
  const dur = () => A?.dur() || S?.src?.d || 0;
  const target = () => { const t = S.p && !S.w ? S.t + (now() - S.at) / 1000 : S.t, d = dur(); return d ? Math.min(t, d) : t; };
  const myCat = () => Cats.mine || { ...Cats.DEF, name: 'Гость ' + sid.slice(0, 3), place: 'sofa', seat: 0 };
  const live = () => [...mates].filter(([, m]) => now() - m.at < 26000);

  /* Источники */
  const clean = (s, n = 80) => Cats.clean(s, n);
  const okSrc = s => {
    if (!s || typeof s !== 'object') return null;
    const v = String(s.v ?? ''), o = { k: s.k, v, n: clean(s.n) }; if (+s.d > 0) o.d = Math.min(+s.d, 86400);
    const good = {
      film: () => /^[0-9a-f]\/[0-9a-f]{2}\/[^/?#\s]+$/.test(v) && /^[\w.]*$/.test(s.r || '') && (o.r = s.r || '', true),
      song: () => !!Music.find(v)?.sc, yt: () => /^[\w-]{11}$/.test(v), rt: () => /^[0-9a-f]{32}$/.test(v),
      vm: () => /^\d+$/.test(v) && /^\w*$/.test(s.h || '') && (o.h = s.h || '', true),
      vk: () => /^-?\d+_\d+$/.test(v) && /^\w*$/.test(s.h || '') && (o.h = s.h || '', true),
      link: () => { try { return v.length < 700 && new URL(v).protocol === 'https:'; } catch { return false; } },
      file: () => v.length < 200 && (o.z = +s.z || 0, true),
    };
    return Object.hasOwn(good, s.k) && good[s.k]() ? o : null;
  };
  const nameOf = s => s.n || (s.k === 'song' ? Music.find(s.v).t : s.k === 'file' ? s.v : SITE[s.k] ? 'Видео с ' + SITE[s.k] : 'Видео по ссылке');
  const parse = text => {
    let u; try { u = new URL(/^https?:\/\//i.test(text.trim()) ? text.trim() : 'https://' + text.trim()); } catch { return { err: 'Это не похоже на ссылку.' }; }
    const h = u.hostname.replace(/^(www|m|music)\./, ''), p = u.pathname; let m;
    if (h === 'youtu.be' || h === 'youtube.com' || h === 'youtube-nocookie.com') { m = h === 'youtu.be' ? p.slice(1, 12) : u.searchParams.get('v') || (p.match(/\/(?:shorts|live|embed|v)\/([\w-]{11})/) || [])[1]; return /^[\w-]{11}$/.test(m || '') ? { k: 'yt', v: m } : { err: 'Нужна ссылка на само видео, а не на канал или плейлист.' }; }
    if (h === 'vimeo.com' || h === 'player.vimeo.com') { m = p.match(/(\d{5,})(?:\/(\w+))?/); return m ? { k: 'vm', v: m[1], h: u.searchParams.get('h') || m[2] || '' } : { err: 'Нужна ссылка на само видео.' }; }
    if (/^(vk\.com|vk\.ru|vkvideo\.ru)$/.test(h)) { m = (p + u.search).match(/(?:video|clip)(-?\d+)_(\d+)/); if (m) return { k: 'vk', v: m[1] + '_' + m[2] }; const o = u.searchParams; return o.get('oid') && o.get('id') ? { k: 'vk', v: o.get('oid') + '_' + o.get('id'), h: o.get('hash') || '' } : { err: 'Нужна ссылка на само видео.' }; }
    if (h === 'rutube.ru') { m = p.match(/([0-9a-f]{32})/); return m ? { k: 'rt', v: m[1] } : { err: 'Нужна ссылка на само видео.' }; }
    if (u.protocol !== 'https:') return { err: 'Нужна ссылка, которая начинается с https.' };
    if (!/\.(mp4|webm|ogv|ogg|mov|m4v|m3u8|mp3|m4a)$/i.test(p)) return { err: 'По этой ссылке страница, а не видео. Подойдут YouTube, VK Видео, Rutube, Vimeo или ссылка, которая кончается на mp4, webm или m3u8.' };
    return { k: 'link', v: u.href, n: decodeURIComponent(p.split('/').pop()).replace(/\.\w+$/, '').replace(/[_-]+/g, ' ') };
  };

  /* Плееры: у всех одинаковые кнопки play, pause, seek, pos, dur, on */
  const fail = msg => { broken = msg; ready = false; draw(); beat(); };
  const native = (kind, api) => { // человек нажал кнопку прямо в плеере площадки
    if (api !== A || !S || S.w || held || now() < quiet || document.hidden) return;
    if (kind === 'pause' && S.p) cmd({ p: false, t: A.pos() }, 'пауза');
    if (kind === 'play' && !S.p) cmd({ p: true, t: A.pos() }, 'поехали');
  };
  const video = (box, urls, vol) => {
    const v = document.createElement('video'); let i = 0, hls = null, heard = now();
    for (const e of ['progress', 'timeupdate', 'loadedmetadata', 'canplay', 'seeked']) v.addEventListener(e, () => { heard = now(); });
    v.playsInline = true; v.preload = 'auto'; v.volume = vol; box.append(v);
    const put = () => {
      const u = urls[i];
      if (/\.m3u8($|\?)/i.test(u) && !v.canPlayType('application/vnd.apple.mpegurl')) {
        script('https://cdn.jsdelivr.net/npm/hls.js@1.5.17/dist/hls.light.min.js', 'sha384-aUXIo1rkYXsnqzYlykJMPPxPku80rMufp2z0gLNU59eAyfNRhP87hllql3hwVjUZ').then(() => {
          hls = new Hls(); hls.loadSource(u); hls.attachMedia(v); hls.on(Hls.Events.ERROR, (_, d) => { if (d.fatal) fail('Этот поток не открывается вне своего сайта.'); });
        }).catch(() => fail('Плеер не загрузился. Проверь интернет.'));
      } else v.src = u;
    };
    v.onerror = () => { if (!v.getAttribute('src')) return; if (++i < urls.length) put(); else fail('Видео не открылось: сайт не отдаёт его или телефон не знает такой формат.'); };
    put();
    const api = {
      play: () => v.play().then(() => { blocked = false; }, e => { if (e.name === 'NotAllowedError') { blocked = true; drawWait(); } }),
      pause: () => v.pause(), seek: t => { try { v.currentTime = t; } catch {} }, pos: () => v.currentTime, dur: () => isFinite(v.duration) ? v.duration : 0,
      on: () => !v.paused && !v.ended, kill: () => { hls?.destroy(); v.removeAttribute('src'); v.load(); v.remove(); }, vol: x => { v.volume = x; }, el: v,
      // загрузка замерла и сама не оживает: открываем то же видео заново с нужной секунды
      stuck: () => v.readyState < 3 && now() - heard > 9000,
      kick: t => { heard = now(); if (hls) return hls.startLoad(t); v.src = urls[i]; v.currentTime = t; api.play(); },
    };
    return api;
  };
  const PLAY = {
    film: (s, box, vol) => {
      const f = s.v.split('/').pop(), t = `${WIKI}transcoded/${s.v}/${f}.`;
      const webm = document.createElement('video').canPlayType('video/webm; codecs="vp9, opus"'), list = [s.r === '' ? WIKI + s.v : t + (s.r || '480p.vp9.webm'), t + '360p.mpeg4.mov', t + '144p.mjpeg.mov'];
      return video(box, webm ? list : [...list.slice(1), list[0]], vol);
    },
    link: (s, box, vol) => video(box, [s.v], vol),
    file: (s, box, vol) => {
      const u = files.get(s.v + s.z); if (u) return video(box, [u], vol);
      box.innerHTML = `<label class="ask"><b>Открой у себя тот же файл</b><span>${esc(s.v)}</span><em class="btn">Выбрать файл</em><input type="file" accept="video/*,audio/*,.mkv"></label>`;
      box.querySelector('input').onchange = e => { const f = e.target.files[0]; if (!f) return; if (f.size !== s.z) snack('Файл другого размера. Если это не то видео, секунды не совпадут.'); files.set(s.v + s.z, URL.createObjectURL(f)); remount(); };
      return null;
    },
    song: (s, box) => {
      const song = Music.find(s.v), f = scFrame(song.sc, false); box.innerHTML = `<img class="art" src="${Music.art(song, 600)}" alt="">`; box.append(f);
      let W, p = 0, d = 0, on = false, up = false, want = false;
      const api = { play: () => { want = true; if (up) W.play(); }, pause: () => { want = false; if (up) W.pause(); }, seek: t => { if (up) W.seekTo(t * 1000); p = t; }, pos: () => p, dur: () => d, on: () => on, kill: () => { box.innerHTML = ''; }, embed: true };
      scLib().then(() => {
        W = SC.Widget(f); const E = SC.Widget.Events;
        W.bind(E.READY, () => { up = true; W.getDuration(x => { d = x / 1000; }); if (want) W.play(); });
        W.bind(E.PLAY, () => { on = true; W.getDuration(x => { d = x / 1000; }); native('play', api); }); W.bind(E.PAUSE, () => { on = false; if (d && p < d - 1) native('pause', api); });
        W.bind(E.PLAY_PROGRESS, e => { p = e.currentPosition / 1000; }); W.bind(E.FINISH, () => { on = false; p = d; }); W.bind(E.ERROR, () => fail('SoundCloud не отдаёт эту песню.'));
      }).catch(() => fail('SoundCloud не загрузился. Проверь интернет.'));
      return api;
    },
    yt: (s, box) => {
      const el = document.createElement('div'); box.append(el); let P = null, up = false, want = false, start = 0;
      const api = { play: () => { want = true; if (up) P.playVideo(); }, pause: () => { want = false; if (up) P.pauseVideo(); }, seek: t => { up ? P.seekTo(t, true) : start = t; }, pos: () => up ? P.getCurrentTime() || 0 : 0, dur: () => up ? P.getDuration() || 0 : 0, on: () => up && [1, 3].includes(P.getPlayerState()), kill: () => { try { P?.destroy(); } catch {} box.innerHTML = ''; }, title: () => up ? P.getVideoData?.().title : '', embed: true };
      const make = () => { if (!el.isConnected) return; P = new YT.Player(el, { videoId: s.v, width: '100%', height: '100%', playerVars: { playsinline: 1, rel: 0, origin: location.origin }, events: {
        onReady: () => { up = true; if (start) P.seekTo(start, true); if (want) P.playVideo(); },
        onStateChange: e => { if (e.data === 1) native('play', api); if (e.data === 2) native('pause', api); },
        onError: e => fail([101, 150, 153].includes(e.data) ? 'Автор запретил показывать это видео вне YouTube. Выбери другое.' : 'YouTube не открыл это видео.'),
      } }); };
      (window.YT?.Player ? Promise.resolve() : new Promise((ok, no) => { const t = setTimeout(() => no(), 15000); window.onYouTubeIframeAPIReady = () => { clearTimeout(t); ok(); }; script('https://www.youtube.com/iframe_api').catch(no); })).then(make).catch(() => fail('YouTube не загрузился. Проверь интернет.'));
      return api;
    },
    vm: (s, box) => {
      const el = document.createElement('div'); el.className = 'fillin'; box.append(el); let P = null, p = 0, d = 0, on = false, want = false;
      const api = { play: () => { want = true; P?.play().catch(() => {}); }, pause: () => { want = false; P?.pause().catch(() => {}); }, seek: t => { P?.setCurrentTime(t).catch(() => {}); }, pos: () => p, dur: () => d, on: () => on, kill: () => { P?.destroy().catch(() => {}); box.innerHTML = ''; }, embed: true };
      (window.Vimeo ? Promise.resolve() : script('https://player.vimeo.com/api/player.js')).then(() => {
        P = new Vimeo.Player(el, { url: `https://vimeo.com/${s.v}${s.h ? '/' + s.h : ''}`, playsinline: true });
        P.on('timeupdate', e => { p = e.seconds; d = e.duration; }); P.on('seeked', e => { p = e.seconds; }); P.on('play', () => { on = true; native('play', api); }); P.on('pause', () => { on = false; if (d && p < d - 1) native('pause', api); });
        P.ready().then(async () => { d = await P.getDuration(); api.name = await P.getVideoTitle().catch(() => ''); if (want) api.play(); }).catch(() => fail('Vimeo не разрешает показывать это видео здесь.'));
      }).catch(() => fail('Vimeo не загрузился. Проверь интернет.'));
      api.title = () => api.name; return api;
    },
    vk: (s, box) => {
      const [oid, id] = s.v.split('_'), f = document.createElement('iframe'); f.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture'; f.title = 'VK Видео';
      f.src = `https://vk.com/video_ext.php?oid=${oid}&id=${id}${s.h ? '&hash=' + s.h : ''}&hd=2&js_api=1`; box.append(f);
      let P = null, up = false, want = false, p = 0, on = false;
      const api = { play: () => { want = true; if (up) P.play(); }, pause: () => { want = false; if (up) P.pause(); }, seek: t => { if (up) P.seek(t); p = t; }, pos: () => p, dur: () => up ? P.getDuration() || 0 : 0, on: () => on, kill: () => { try { P?.destroy(); } catch {} box.innerHTML = ''; }, embed: true };
      (window.VK?.VideoPlayer ? Promise.resolve() : script('https://vk.com/js/api/videoplayer.js')).then(() => {
        P = VK.VideoPlayer(f); const E = VK.VideoPlayer.Events || {}, go = e => { p = e?.time ?? p; on = true; native('play', api); };
        P.on(E.INITED || 'inited', () => { up = true; if (want) P.play(); }); P.on(E.TIMEUPDATE || 'timeupdate', e => { p = e.time; }); P.on(E.STARTED || 'started', go); P.on(E.RESUMED || 'resumed', go);
        P.on(E.PAUSED || 'paused', () => { on = false; if (p < api.dur() - 1) native('pause', api); }); P.on(E.ENDED || 'ended', () => { on = false; p = api.dur(); }); P.on(E.ERROR || 'error', () => fail('VK не разрешает показывать это видео здесь.'));
      }).catch(() => fail('VK Видео не загрузилось. Проверь интернет.'));
      return api;
    },
    rt: (s, box) => {
      const f = document.createElement('iframe'); f.allow = 'autoplay; clipboard-write; fullscreen; encrypted-media'; f.title = 'Rutube'; f.src = 'https://rutube.ru/play/embed/' + s.v; box.append(f);
      let up = false, want = false, p = 0, d = 0, on = false;
      const tell = (type, data = {}) => f.contentWindow?.postMessage(JSON.stringify({ type, data }), 'https://rutube.ru');
      const api = { play: () => { want = true; if (up) tell('player:play'); }, pause: () => { want = false; if (up) tell('player:pause'); }, seek: t => { if (up) tell('player:setCurrentTime', { time: t }); p = t; }, pos: () => p, dur: () => d, on: () => on, kill: () => { removeEventListener('message', hear); box.innerHTML = ''; }, embed: true };
      const hear = e => {
        if (e.source !== f.contentWindow || e.origin !== 'https://rutube.ru') return;
        let m; try { m = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; } catch { return; }
        const x = m.data || {};
        if (m.type === 'player:ready') { up = true; if (want) tell('player:play'); }
        if (m.type === 'player:currentTime') p = +x.time || 0;
        if (m.type === 'player:durationChange') d = +x.duration || 0;
        if (m.type === 'player:playComplete') { on = false; p = d; }
        if (m.type === 'player:error') fail('Rutube не открыл это видео.');
        if (m.type === 'player:changeState') { const was = on; on = x.state === 'playing'; if (on && !was) native('play', api); if (x.state === 'paused' && (!d || p < d - 1)) native('pause', api); }
      };
      addEventListener('message', hear); return api;
    },
  };

  /* Общее состояние */
  const same = (a, b) => a?.k === b?.k && a?.v === b?.v;
  const remount = () => {
    A?.kill(); A = null; $('screen').innerHTML = ''; ready = false; blocked = false; broken = ''; base = null; moved = 0; prevPos = 0; mount = now();
    $('stage').dataset.k = S.src?.k || ''; if (S.src) { Music.pause(); A = PLAY[S.src.k](S.src, $('screen'), +$('cvol').value / 100); }
    draw();
  };
  const apply = (old, fresh) => {
    if (fresh || !same(old.src, S.src)) remount();
    else if (S.w && !old.w) { ready = false; base = null; }
    if (S.w && (!old.w || fresh)) waitFrom = now();
    if (S.src && S.p) Music.pause();
    draw(); tick();
  };
  const cmd = (patch, note) => {
    if (!S) return;
    const old = S, fresh = 'src' in patch;
    S = { ...S, t: target(), at: now(), ...patch, q: S.q + 1, by: sid };
    held = false; lastSeek = 0; if ('t' in patch) moved = 2;
    if (note) line(myCat().name, note, 'did');
    apply(old, fresh); beat({ e: note });
  };
  const start = (src, l = S.l) => cmd({ src, l, p: true, t: 0, w: 1 }, `включает «${nameOf(src)}»`);
  const queue = src => { if (!S.src) return start(src); if (S.l.length >= 12) return snack('В очереди уже 12 видео. Посмотрите сначала их.'); cmd({ l: [...S.l, src] }, `в очередь «${nameOf(src)}»`); };
  const next = () => {
    if (S.l.length) return start(S.l[0], S.l.slice(1));
    if (S.src?.k === 'song') { const F = Music.FULL.filter(s => s.y !== S.src.v); return start({ k: 'song', v: F[Math.floor(Math.random() * F.length)].y }); }
    snack('Очередь пустая. Выбери, что смотрим дальше.');
  };
  const first = L => [sid, ...L].sort()[0] === sid;
  const tick = () => {
    if (!S?.src) return;
    for (const [i, m] of mates) if (now() - m.at > 26000) { mates.delete(i); line(m.c.name, 'выходит', 'did'); drawSeats(); }
    paint();
    if (!A || broken) return;
    const pos = A.pos(), step = pos - prevPos; prevPos = pos;
    const run = A.on() && step > .05 && step < 2.5; moved = run ? moved + 1 : 0;
    if (held) return;
    if (S.p && !blocked && !(S.w && ready) && A.stuck?.()) { const t = S.w ? 0 : target() + 2, d = dur(); lastSeek = lastPlay = now(); moved = 0; quiet = now() + 2500; return A.kick(d ? Math.min(t, d - .5) : t); }
    if (S.w) {
      if (!ready) {
        if (base === null && A.on()) base = pos;
        if (base !== null && pos < base) base = pos;
        if (run && pos - base > .2) { ready = true; const alone = !live().length; if (alone) return cmd({ w: 0, p: true, t: pos }); quiet = now() + 2500; A.pause(); if (!A.el || pos > 1) A.seek(0); beat(); drawWait(); }
        else if (!A.on() && now() - lastPlay > 2000) { lastPlay = now(); quiet = now() + 1500; A.play(); }
      } else if (A.on()) A.pause();
      const L = live(), ok = L.filter(([, m]) => m.r && m.q === S.q);
      if (ready && (ok.length === L.length || now() - waitFrom > 75000) && first(ok.map(x => x[0]))) cmd({ w: 0, p: true, t: A.el && pos < 1 ? pos : 0 }, L.length ? 'все готовы, поехали' : '');
      return;
    }
    const want = target(), d = dur();
    if (S.p && d && want >= d - .3) {
      if (first(live().map(x => x[0])) && now() - S.at > 1500) S.l.length || S.src.k === 'song' ? next() : cmd({ p: false, t: d }, 'конец');
      return;
    }
    if (S.p && !A.on() && now() - lastPlay > 2000) { lastPlay = now(); quiet = now() + 1500; A.play(); }
    if (!S.p && A.on()) { quiet = now() + 1500; A.pause(); }
    // человек перемотал прямо в плеере площадки
    if (A.embed && S.p && now() > quiet && now() - lastSeek > 3000 && d && (step > 4 || step < -3) && Math.abs(pos - want) > 4) return cmd({ t: pos }, 'перемотка на ' + clock(pos));
    const lag = want - pos, near = A.embed ? 1 : S.p ? 1.5 : .3;
    if (A.el) A.el.playbackRate = S.p && Math.abs(lag) > .1 && Math.abs(lag) <= near ? 1 + clamp(lag * .15, -.08, .08) : 1;
    if (d && Math.abs(lag) > near && now() - lastSeek > 2500 && (!S.p || moved > 1)) { lead = now() - lastSeek < 12000 ? clamp(lead + lag, 0, 6) : .15; lastSeek = now(); quiet = now() + 2500; A.seek(S.p ? Math.min(want + lead, d - .5) : want); moved = 0; }
    drawWait();
  };

  /* Обмен */
  const te = new TextEncoder(), td = new TextDecoder();
  const send = async o => {
    if (!key || !Net.up()) return;
    const t = topic, iv = crypto.getRandomValues(new Uint8Array(12)), ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, te.encode(JSON.stringify({ i: sid, v: now(), ...o }))));
    const b = new Uint8Array(12 + ct.length); b.set(iv); b.set(ct, 12); let s = ''; for (const x of b) s += String.fromCharCode(x);
    Net.say(t, btoa(s));
  };
  const beat = (x = {}) => { if (S) { const { name, say, place, seat, ...c } = myCat(); send({ a: 'b', c: { name, ...c }, s: { ...S, t: target(), at: 0 }, r: ready, ...x }); } };
  const hear = async ev => {
    if (!key) return; let m;
    try { const b = Uint8Array.from(atob(ev.content), c => c.charCodeAt(0)); m = JSON.parse(td.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, key, b.slice(12)))); } catch { return; }
    if (!S || typeof m.i !== 'string' || m.i === sid || m.i.length > 20) return;
    const late = now() - m.v; if (!(off.get(m.i) <= late)) off.set(m.i, late); const lag = Math.min(10, (late - off.get(m.i)) / 1000 + .12);
    const mate = mates.get(m.i);
    if (m.a === 'bye') { if (mate) { mates.delete(m.i); line(mate.c.name, 'выходит', 'did'); drawSeats(); } return; }
    if (m.a === 'm') return mate && line(mate.c.name, String(m.x).slice(0, 200));
    if (m.a === 'r') return pop(m.i, EMO[m.x | 0]);
    if (m.a !== 'b' || !m.s || (!mate && mates.size > 30)) return;
    mates.set(m.i, { c: Cats.norm(m.c || {}), at: now(), r: !!m.r, q: +m.s.q || 0 });
    if (!mate) { line(mates.get(m.i).c.name, 'заходит', 'did'); buzz('soft'); setTimeout(beat, Math.random() * 400); }
    const s = m.s, q = +s.q || 0, by = String(s.by || '');
    if (q > S.q || (q === S.q && by > S.by)) {
      const old = S, src = s.src ? okSrc(s.src) : null, t = clamp(+s.t || 0, 0, 1e6);
      S = { q, by, src, p: !!s.p, w: s.w ? 1 : 0, t: s.p && !s.w ? t + lag : t, at: now(), l: (Array.isArray(s.l) ? s.l : []).slice(0, 12).map(okSrc).filter(Boolean) };
      held = false; lastSeek = 0; moved = 2;
      if (m.e && typeof m.e === 'string') line(mates.get(m.i).c.name, m.e.slice(0, 140), 'did');
      apply(old, !same(old.src, src));
    } else if (q === S.q && S.p && !S.w && m.i === S.by) { const t = (+s.t || 0) + lag; if (Math.abs(t - target()) > .35) { S.t = t; S.at = now(); } }
    if (!mate || mate.r !== !!m.r) drawSeats();
    if (S.w) drawWait();
  };
  const secret = async c => {
    const k = await crypto.subtle.importKey('raw', te.encode(c), 'PBKDF2', false, ['deriveBits']);
    const b = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: te.encode('yall-kino-2'), iterations: 200000 }, k, 512));
    return ['yall-room-' + Net.hex(b.slice(0, 16)), await crypto.subtle.importKey('raw', b.slice(32), 'AES-GCM', false, ['encrypt', 'decrypt'])];
  };
  const pretty = c => c.slice(0, 4) + '-' + c.slice(4);
  const enter = async (c, src) => {
    if (S) leave(true);
    code = c; S = empty(); mates = new Map(); off = new Map(); $('log').innerHTML = '';
    document.body.classList.add('inroom'); $('lobby').hidden = true; $('room').hidden = false; $('rcode').textContent = pretty(c);
    line('', src ? 'Комната готова. Позови друзей: код сверху.' : 'Захожу в комнату…', 'did');
    remount(); drawSeats(); drawQueue();
    if (src) start(src);
    timers = [setInterval(tick, 500), setInterval(beat, 7000)];
    try { await Net.start(); const [t, k] = await secret(c); if (code !== c) return; topic = t; key = k; } catch { line('', 'Нет связи с узлами. Проверь интернет и зайди ещё раз.', 'did'); return; }
    Net.sub('room', { kinds: [Net.LIVE], '#t': [topic], since: Math.floor(now() / 1000) - 3 }, hear);
    beat(); timers.push(setTimeout(beat, 1200), setTimeout(beat, 3000), setTimeout(() => { if (S && code === c && !mates.size && !src) line('', 'Пока тут только ты. Нажми «Позвать».', 'did'); }, 5500));
  };
  const leave = quietly => {
    if (!S) return; send({ a: 'bye' }); Net.unsub('room'); timers.forEach(t => { clearInterval(t); clearTimeout(t); }); A?.kill(); A = null; S = null; code = ''; key = null;
    $('screen').innerHTML = ''; document.body.classList.remove('inroom'); $('stage').classList.remove('full');
    if (!quietly) { $('room').hidden = true; $('lobby').hidden = false; }
  };
  const fresh = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), x => ABC[x % 31]).join('');
  const host = src => S ? (src ? start(src) : null) : enter(fresh(), src);
  const join = text => { const c = String(text).toUpperCase().replace(/[^A-Z0-9]/g, ''); if (c.length !== 8) return snack('В коде комнаты 8 букв и цифр. Проверь, всё ли скопировалось.'); enter(c); };

  /* Рисование */
  const line = (who, text, cls = '') => { const L = $('log'), p = document.createElement('p'); p.className = cls; p.innerHTML = `${who ? `<b>${esc(who)}</b> ` : ''}${esc(text)}`; const down = L.scrollHeight - L.scrollTop - L.clientHeight < 60; L.append(p); while (L.children.length > 120) L.firstChild.remove(); if (down) L.scrollTop = L.scrollHeight; };
  const drawSeats = () => { if (!S) return; $('seats').innerHTML = [[sid, { c: Cats.norm(myCat()), r: ready }], ...mates].map(([i, m]) => `<button data-s="${esc(i)}" class="${i === sid ? 'me' : ''}${S.w && (i === sid ? ready : m.r) ? ' ok' : ''}">${catSvg({ ...m.c, pose: 'back' })}<b>${esc(m.c.name)}</b></button>`).join(''); };
  const drawQueue = () => { $('queue').hidden = !S.l.length; $('queue').innerHTML = '<h3>Дальше</h3>' + S.l.map((s, i) => `<div><button data-i="${i}"><b>${esc(nameOf(s))}</b><i>${NOAD[s.k] || SITE[s.k]}</i></button><button class="del" data-d="${i}" aria-label="Убрать из очереди">${icon('x')}</button></div>`).join(''); };
  const drawWait = () => {
    if (!S) return; const w = $('wait'); let t = '', b = '';
    if (broken) [t, b] = [broken, S.l.length ? 'Дальше' : 'Выбрать другое'];
    else if (held) [t, b] = ['У тебя на паузе, остальные смотрят.', 'Догнать'];
    else if (blocked) [t, b] = ['Телефон просит нажать самому.', 'Смотреть со всеми'];
    else if (S.src?.k === 'file' && !A) t = 'Комната ждёт, пока ты откроешь файл.';
    else if (S.w) { const L = live(), n = L.filter(([, m]) => m.r && m.q === S.q).length + ready; t = L.length ? `Готовы ${n} из ${L.length + 1}. ${SITE[S.src.k] ? 'Если у кого-то реклама, она доиграет, и начнём вместе.' : 'Начнём все вместе.'}` : SITE[S.src.k] ? `Загружаю ${SITE[S.src.k]}. Если само не началось, нажми на видео.` : 'Загружаю…'; b = L.length && ready ? 'Начать сейчас' : ''; }
    else if (S.p && A && !A.on() && now() - mount > 7000) t = SITE[S.src.k] ? 'Если видео стоит, нажми на него.' : 'Загружаю…';
    if (w.dataset.t !== t + b) { w.dataset.t = t + b; w.hidden = !t; w.innerHTML = `<span>${esc(t)}</span>${b ? `<button class="btn">${b}</button>` : ''}`; }
  };
  $('wait').onclick = e => {
    if (!e.target.closest('button')) return;
    if (broken) return S.l.length ? next() : pick();
    if (held || blocked) { held = false; blocked = false; Music.pause(); lastSeek = 0; moved = 2; lastPlay = now(); quiet = now() + 1500; A?.play(); return drawWait(); }
    if (S.w) cmd({ w: 0, p: true, t: 0 }, 'не ждём, поехали');
  };
  const paint = () => { if (!S || drag) return; const d = dur(), t = S.w ? 0 : target(); $('cseek').value = d ? t / d * 1000 : 0; $('cseek').style.setProperty('--p', $('cseek').value / 10 + '%'); $('ctime').textContent = clock(t) + (d ? ' / ' + clock(d) : ''); const n = A?.title?.(); if (n && S.src && !S.src.n) { S.src.n = clean(n); $('what').textContent = S.src.n; } };
  const draw = () => {
    if (!S) return; $('idle').hidden = !!S.src; setIcon($('cplay'), S.p ? 'pause' : 'play'); $('cplay').setAttribute('aria-label', S.p ? 'Пауза для всех' : 'Играть для всех');
    $('what').textContent = S.src ? nameOf(S.src) : 'Ничего не включено'; $('whence').textContent = S.src ? NOAD[S.src.k] || `${SITE[S.src.k]}, может быть реклама` : 'Кто угодно может выбрать';
    $('cvol').hidden = !A?.vol; paint(); drawWait(); drawSeats(); drawQueue();
  };
  const pop = (i, e) => { if (!e) return; const b = $('seats').querySelector(`[data-s="${CSS.escape(i)}"]`); if (!b) return; const s = document.createElement('span'); s.className = 'emo'; s.textContent = e; s.style.setProperty('--dx', Math.random() * 40 - 20 + 'px'); s.onanimationend = () => s.remove(); b.append(s); b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop'); };

  /* Кнопки комнаты */
  $('cplay').onclick = () => { if (!S?.src) return pick(); if (S.w) return cmd({ w: 0, p: true, t: 0 }, 'не ждём, поехали'); const end = dur() && target() > dur() - .6; S.p ? cmd({ p: false }, 'пауза') : cmd({ p: true, ...(end ? { t: 0 } : {}) }, 'поехали'); buzz(); };
  const jump = d => { if (S?.src && !S.w) { const t = Math.max(0, Math.min(target() + d, (dur() || 1e6) - 1)); cmd({ t }, 'перемотка на ' + clock(t)); } };
  $('cback').onclick = () => jump(-10); $('cfwd').onclick = () => jump(10); $('cnext').onclick = () => { if (S) next(); };
  $('cseek').oninput = () => { drag = true; $('cseek').style.setProperty('--p', $('cseek').value / 10 + '%'); $('ctime').textContent = clock(dur() * $('cseek').value / 1000); };
  $('cseek').onchange = () => { drag = false; if (S?.src && !S.w && dur()) { const t = dur() * $('cseek').value / 1000; cmd({ t }, 'перемотка на ' + clock(t)); } };
  $('cvol').oninput = () => { A?.vol?.(+$('cvol').value / 100); $('cvol').style.setProperty('--p', $('cvol').value + '%'); };
  $('cfull').onclick = async () => {
    const s = $('stage'), v = A?.el;
    if (document.fullscreenElement) return document.exitFullscreen(); if (s.classList.contains('full')) return s.classList.remove('full');
    try { if (!s.requestFullscreen) throw 0; await s.requestFullscreen(); } catch { if (v?.webkitEnterFullscreen) try { return v.webkitEnterFullscreen(); } catch {} s.classList.add('full'); snack('Чтобы свернуть, нажми на видео или «Назад».'); }
  };
  $('screen').onclick = () => { if ($('stage').classList.contains('full')) $('stage').classList.remove('full'); else if (A?.el) $('cplay').click(); };
  $('react').innerHTML = EMO.map((e, i) => `<button data-i="${i}">${e}</button>`).join('');
  $('react').onclick = e => { const b = e.target.closest('button'); if (!b || !S) return; pop(sid, EMO[b.dataset.i]); send({ a: 'r', x: +b.dataset.i }); buzz('soft'); };
  $('seats').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.s === sid) return Cats.edit(); const c = mates.get(b.dataset.s)?.c; if (c?.tg) openLink('https://t.me/' + c.tg); else pop(b.dataset.s, '🐾'); };
  $('cform').onsubmit = e => { e.preventDefault(); const x = $('cmsg').value.trim(); if (!x || !S) return; $('cmsg').value = ''; line(myCat().name, x, 'my'); send({ a: 'm', x }); $('log').scrollTop = 1e9; };
  $('queue').onclick = e => { const d = e.target.closest('[data-d]'), i = e.target.closest('[data-i]'); if (d) cmd({ l: S.l.filter((_, n) => n !== +d.dataset.d) }, 'убирает из очереди'); else if (i) start(S.l[+i.dataset.i], S.l.filter((_, n) => n !== +i.dataset.i)); };
  $('invite').onclick = () => share(`Смотрим вместе в yall.txt! Код комнаты: ${pretty(code)}`, `${APP}?startapp=room_${code}`);
  $('rcode').onclick = () => navigator.clipboard?.writeText(pretty(code)).then(() => snack('Код скопирован'), () => {});
  $('leave').onclick = () => leave(); addEventListener('pagehide', () => { if (S) send({ a: 'bye' }); });
  $('mk').onclick = () => { host(); buzz(); };
  $('joinf').onsubmit = e => { e.preventDefault(); join($('code').value); };

  /* Что смотрим */
    const tile = (s, img, sub, i) => `<div class="film"><button data-n="${i}"><img src="${esc(img)}" alt="" loading="lazy"><b>${esc(nameOf(s))}</b><span>${esc(sub)}</span></button>${S ? `<button class="add" data-q="${i}" aria-label="В очередь">+</button>` : ''}</div>`;
  let ptab = 'link', shown = [], found = null, busy = false;
  const act = e => { const n = e.target.closest('[data-n]'), q = e.target.closest('[data-q]'); if (!n && !q) return; const s = shown[(n || q).dataset[n ? 'n' : 'q']]; if (q) { queue(s); return snack('В очереди: ' + nameOf(s)); } $('picker').close(); host(s); };
  const search = async q => {
    busy = true; body();
    try {
      const j = await fetch('https://commons.wikimedia.org/w/api.php?' + new URLSearchParams({ origin: '*', format: 'json', action: 'query', generator: 'search', gsrsearch: q + ' filetype:video', gsrnamespace: 6, gsrlimit: 24, prop: 'videoinfo', viprop: 'url|derivatives|extmetadata|size', viurlwidth: 500, viextmetadatafilter: 'LicenseShortName' }), { signal: AbortSignal.timeout(15000) }).then(r => r.json());
      found = Object.values(j.query?.pages || {}).sort((a, b) => a.index - b.index).map(p => {
        const v = p.videoinfo?.[0]; if (!v || v.duration < 15) return null;
        const keys = (v.derivatives || []).map(x => x.transcodekey).filter(Boolean), r = ['480p.vp9.webm', '360p.vp9.webm', '240p.vp9.webm', '480p.webm', '360p.webm'].find(k => keys.includes(k)) || '';
        const s = okSrc({ k: 'film', v: v.url.split('?')[0].replace(WIKI, ''), n: p.title.replace(/^File:|\.\w+$/g, '').replace(/_/g, ' '), d: v.duration, r });
        return s && [s, v.thumburl, `${clock(v.duration)}, ${v.extmetadata?.LicenseShortName?.value || 'свободная лицензия'}`];
      }).filter(Boolean);
    } catch { found = []; snack('Архив не ответил. Попробуй ещё раз.'); }
    busy = false; body();
  };
  const body = () => {
    $$('#ptabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === ptab)); const P = $('pbody'); shown = [];
    const grid = L => { shown = L.map(x => x[0]); return `<div class="films">${L.map((x, i) => tile(...x, i)).join('')}</div>`; };
    if (ptab === 'film') {
      const q = P.querySelector('#fq')?.value || '';
      P.innerHTML = `<form id="ff" class="row"><input id="fq" type="search" autocomplete="off" placeholder="Поиск по открытому архиву" aria-label="Поиск по открытому архиву" value="${esc(q)}"><button class="btn">Найти</button></form><div class="chips quick">${[['Чаплин', 'Chaplin film'], ['Мультики', 'animated short film'], ['Ужасы', 'horror film 1920s'], ['Космос', 'NASA space'], ['Котики', 'cat kitten']].map(x => `<button type="button" data-f="${x[1]}">${x[0]}</button>`).join('')}</div>${busy ? '<p class="hint">Ищу…</p>' : found ? found.length ? grid(found) : '<p class="hint">Ничего не нашлось. Архив лучше понимает английские слова.</p>' : ''}<p class="hint">Викисклад: старое кино, мультики и записи со свободной лицензией. Без рекламы.</p>`;
      $('ff').onsubmit = e => { e.preventDefault(); const v = $('fq').value.trim(); if (v) search(v); else { found = null; body(); } };
      P.querySelector('.quick').onclick = e => { const b = e.target.closest('button'); if (b) { $('fq').value = b.textContent; search(b.dataset.f); } };
    }
    if (ptab === 'song') P.innerHTML = grid(Music.FULL.map(s => [{ k: 'song', v: s.y }, Music.art(s), s.a])) + '<p class="hint">Целые песни из официальных аккаунтов. Без рекламы.</p>';
    if (ptab === 'link') {
      P.innerHTML = `<form id="lf"><input id="lu" type="text" inputmode="url" autocomplete="off" placeholder="Вставь ссылку на видео" aria-label="Ссылка на видео"><p id="le" class="hint" role="alert"></p><div class="acts"><button class="btn">Включить всем</button>${S ? '<button type="button" class="btn ghost" id="lq">В очередь</button>' : ''}</div></form><ul class="src"><li><b>Без рекламы</b> прямая ссылка на файл: mp4, webm, m3u8</li><li><b>Как повезёт</b> YouTube, VK Видео, Rutube, Vimeo. Площадка может показать свою рекламу, убрать её нельзя. Комната подождёт всех и начнёт с одной секунды.</li></ul>`;
      const take = f => { const s = parse($('lu').value); if (s.err) { $('le').textContent = s.err; return; } const o = okSrc(s); if (!o) { $('le').textContent = 'Эту ссылку открыть не получится.'; return; } $('picker').close(); f(o); };
      $('lf').onsubmit = e => { e.preventDefault(); take(host); }; if (S) $('lq').onclick = () => take(queue);
    }
    if (ptab === 'file') {
      P.innerHTML = '<label class="ask"><b>Видео с твоего устройства</b><span>Файл никуда не отправляется. Друзья должны открыть у себя такой же, а секунды приложение сведёт само.</span><em class="btn">Выбрать файл</em><input type="file" accept="video/*,audio/*,.mkv"></label>';
      P.querySelector('input').onchange = e => { const f = e.target.files[0]; if (!f) return; files.set(f.name.slice(0, 199) + f.size, URL.createObjectURL(f)); $('picker').close(); host({ k: 'file', v: f.name.slice(0, 199), z: f.size, n: '' }); };
    }
  };
  $('ptabs').onclick = e => { const b = e.target.closest('button'); if (b) { ptab = b.dataset.p; body(); } };
  $('pbody').onclick = act;
  const pick = () => { body(); $('picker').showModal(); };
  $('pick').onclick = $('idle').onclick = pick;
  const row = L => L.map(c => catSvg({ ...Cats.DEF, ...c, pose: 'back' })).join('');
  $('hfilm').innerHTML = row([{ fur: 'ginger' }, { fur: 'black', pat: 'none', head: 'bread' }, { fur: 'blue', pat: 'none', head: 'bow' }]);
  $('hall').innerHTML = `<i>${icon('play')}</i><div>${row([{ fur: 'cream' }, { fur: 'black', pat: 'none', head: 'bread' }, { fur: 'rose', pat: 'none', head: 'phones' }, { fur: 'grey', head: 'santa' }])}</div>`;
  when('cinema', () => { if (S) drawSeats(); });
  Net.watch(n => { if (S && key && n) beat(); });
  return { host, join, hold: () => { if (S?.src && S.p && A && !held) { held = true; quiet = now() + 1500; A.pause(); drawWait(); } }, parse, okSrc, get state() { return S && { ...S, target: target(), pos: A?.pos(), on: A?.on(), ready, dur: dur(), mates: mates.size, code, broken, held, blocked }; } };
})();
