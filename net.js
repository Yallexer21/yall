'use strict';
/* Общая сеть. Своего сервера у приложения нет: места котов и комнаты живут на бесплатных
   открытых узлах Nostr. У каждого гостя свой ключ, поэтому чужого кота подвинуть нельзя.
   Всё, что касается котов, видно всем. Переписка и просмотр в комнате зашифрованы её кодом. */
const Net = (() => {
  const RELAYS = ['wss://relay.primal.net', 'wss://nos.lol', 'wss://relay.nostr.net', 'wss://nostr.mom', 'wss://offchain.pub'];
  const LIB = ['https://cdn.jsdelivr.net/npm/nostr-tools@2.10.4/lib/nostr.bundle.js', 'sha384-7QhkjSj3gv2n85FuieRm3v1PhqM4Ux9EELcYHVSkMiCw+Y6DMhCNnHpkPHRjYmcN'];
  const LIVE = 24817, KEEP = 30078;
  const socks = new Map(), subs = new Map(), seen = new Set(), pend = new Map();
  let N, sk, pk = '', going = null, last = 0;
  const hex = b => [...b].map(x => x.toString(16).padStart(2, '0')).join('');
  const unhex = h => new Uint8Array(h.match(/../g).map(x => parseInt(x, 16)));

  const key = () => new Promise(ok => {
    const mine = local('key'), good = k => /^[0-9a-f]{64}$/.test(k || '');
    const end = k => { if (!good(k)) k = hex(N.generateSecretKey()); if (k !== mine) save('key', k); ok(unhex(k)); };
    if (!has('6.9')) return end(mine);
    let done = false; const once = k => { if (!done) { done = true; end(k); } };
    setTimeout(() => once(mine), 1800);
    try { tg.CloudStorage.getItem('key', (e, c) => { if (good(c)) once(c); else { if (good(mine)) save('key', mine); once(mine); } }); } catch { once(mine); }
  });
  const open = (u, wait = 1500) => {
    let w; try { w = new WebSocket(u); } catch { return; }
    socks.set(u, w);
    w.onopen = () => {
      wait = 1500;
      for (const [id, s] of subs) w.send(JSON.stringify(['REQ', id, s.filter]));
      for (const e of pend.values()) w.send(JSON.stringify(['EVENT', e]));
      state();
    };
    w.onmessage = m => {
      let d; try { d = JSON.parse(m.data); } catch { return; }
      const s = subs.get(d[1]); if (!s) return;
      if (d[0] === 'EOSE') return s.ready?.();
      if (d[0] !== 'EVENT' || seen.has(d[1] + d[2]?.id)) return;
      if (String(d[2].content).length > 16000 || !N.verifyEvent(d[2])) return;
      seen.add(d[1] + d[2].id); if (seen.size > 5000) seen.clear();
      s.cb(d[2]);
    };
    w.onclose = () => { state(); setTimeout(() => open(u, Math.min(wait * 2, 60000)), wait); };
  };
  const live = () => [...socks.values()].filter(w => w.readyState === 1);
  const watchers = [];
  const state = () => watchers.forEach(f => f(live().length));
  const start = () => going ||= (async () => {
    await script(...LIB); N = window.NostrTools;
    sk = await key(); pk = N.getPublicKey(sk);
    RELAYS.forEach(u => open(u));
  })().catch(e => { going = null; throw e; });
  const push = (kind, tags, content) => {
    last = Math.max(Math.floor(Date.now() / 1000), kind === KEEP ? last + 1 : 0);
    const e = N.finalizeEvent({ kind, created_at: last, tags, content }, sk), s = JSON.stringify(['EVENT', e]);
    if (kind === KEEP) pend.set(tags[0][1], e);
    live().forEach(w => w.send(s));
    return e;
  };
  const sub = (id, filter, cb, ready) => { subs.set(id, { filter, cb, ready }); live().forEach(w => w.send(JSON.stringify(['REQ', id, filter]))); };
  const unsub = id => { if (subs.delete(id)) live().forEach(w => w.send(JSON.stringify(['CLOSE', id]))); };
  return {
    start, sub, unsub, watch: f => watchers.push(f), up: () => live().length, get pk() { return pk; }, LIVE, KEEP, hex,
    keep: (d, content) => push(KEEP, [['d', d], ['t', d]], content),
    say: (t, content) => push(LIVE, [['t', t]], content),
  };
})();
