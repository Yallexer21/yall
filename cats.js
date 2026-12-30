'use strict';
/* Коты: рисунок, места в доме, редактор и привязка Telegram */
const LOOK = {
  fur: { // название, шерсть, тень, светлое
    black: ['Чёрный', '#6b5672', '#4e3d55', '#9a83a1'], ginger: ['Рыжий', '#e08a3c', '#b9641f', '#fbdcae'], white: ['Белый', '#f7f1ec', '#d5c8c6', '#ffffff'],
    grey: ['Серый', '#8d8796', '#6a6475', '#d9d4de'], cream: ['Кремовый', '#ecc893', '#cfa066', '#fff0d3'], rose: ['Розовый', '#ee9aa5', '#cf6f80', '#ffe1e2'],
    choco: ['Шоколадный', '#94634b', '#6e4431', '#e2bda0'], blue: ['Голубой', '#8fa9c9', '#6a86aa', '#dfeaf6'], mint: ['Мятный', '#97cdb0', '#6da98a', '#e2f5ea'],
    lilac: ['Сиреневый', '#b79ad6', '#9175b5', '#ede2f9'], space: ['Космический', '#48427a', '#312c5a', '#8a80d0'], lime: ['Лаймовый', '#c3cf6a', '#98a544', '#f2f6cf'],
  },
  pat: { none: ['Без узора'], tabby: ['Полоски'], calico: ['Трёхцветный'], tux: ['Во фраке'], siam: ['Сиамский'], spots: ['Пятна'], socks: ['Носочки'], stars: ['Звёзды'] },
  eyes: { ruby: ['Рубиновые', '#c22e4a'], amber: ['Янтарные', '#d98a1c'], green: ['Зелёные', '#3f9a5a'], blue: ['Синие', '#3b7fd0'], violet: ['Фиолетовые', '#8a55c8'], pink: ['Розовые', '#e8659a'], odd: ['Разные', '#3b7fd0'] },
  look: { open: ['Смотрит'], wink: ['Подмигивает'], happy: ['Доволен'], sly: ['Хитрый'], wow: ['В шоке'], love: ['Влюблён'], grumpy: ['Ворчит'], shut: ['Дремлет'] },
  pose: { sit: ['Сидит'], wave: ['Машет'], loaf: ['Батон'], lie: ['Валяется'], sleep: ['Спит'], back: ['Отвернулся'] },
  head: { none: ['Ничего'], bread: ['Хлеб'], phones: ['Наушники'], bow: ['Бантик'], santa: ['Шапка Деда Мороза'], crown: ['Корона'], beanie: ['Шапка'], witch: ['Шляпа ведьмы'], flower: ['Цветок'], egg: ['Яичница'], halo: ['Нимб'], horns: ['Рожки'], shades: ['Очки'] },
  neck: { none: ['Ничего'], bell: ['Колокольчик'], scarf: ['Шарф'], tie: ['Галстук'], cloth: ['Платок'], pearls: ['Бусы'] },
  item: { none: ['Ничего'], toast: ['Тост'], fish: ['Рыбка'], pad: ['Геймпад'], tea: ['Бабл-ти'], heart: ['Сердце'], yarn: ['Клубок'], gift: ['Подарок'] },
};
const LTABS = { fur: 'Шерсть', pat: 'Узор', eyes: 'Глаза', look: 'Взгляд', pose: 'Поза', head: 'На голове', neck: 'На шее', item: 'В лапах' };

const catSvg = (() => {
  const line = 'fill="none" stroke-linecap="round" stroke-linejoin="round"';
  const HAT = {
    bread: '<path d="M36 26c-7-3-7-15 4-16h40c11 1 11 13 4 16v5H36z" fill="#f8e4bf" stroke="#b8732f" stroke-width="4.500" stroke-linejoin="round"/>',
    phones: `<path d="M19 52C15 4 105 4 101 52" ${line} stroke="#b5243f" stroke-width="7"/><rect x="11" y="42" width="15" height="26" rx="7.500" fill="#e84a64"/><rect x="94" y="42" width="15" height="26" rx="7.500" fill="#e84a64"/>`,
    bow: '<path d="M60 22 40 11c-4-2-7 1-6 5l3 15c1 4 5 5 8 3zM60 22l20-11c4-2 7 1 6 5l-3 15c-1 4-5 5-8 3z" fill="#e84a64"/><circle cx="60" cy="23" r="6" fill="#a81f38"/>',
    santa: '<path d="M33 26C34 6 62-2 82 6c14 6 19 18 21 32l-14-10c1 1 0 2-1 2z" fill="#d42f47"/><rect x="29" y="21" width="62" height="11" rx="5.500" fill="#fff"/><circle cx="103" cy="39" r="7" fill="#fff"/>',
    crown: '<path d="M41 28 37 7l13 9L60 2l10 14 13-9-4 21z" fill="#f0bd6d" stroke="#b8732f" stroke-width="2.500" stroke-linejoin="round"/><circle cx="60" cy="20" r="3.500" fill="#e84a64"/><circle cx="48" cy="22" r="2.200" fill="#fff"/><circle cx="72" cy="22" r="2.200" fill="#fff"/>',
    beanie: '<path d="M31 30C31 2 89 2 89 30z" fill="#3b7fd0"/><rect x="27" y="24" width="66" height="11" rx="5.500" fill="#dfeaf6"/><circle cx="60" cy="7" r="7" fill="#dfeaf6"/>',
    witch: '<path d="M41 27C48 18 54 8 62 1c10 0 7 10 6 13 5 3 9 8 12 13z" fill="#4b3470"/><path d="m44 22 33 0 3 6H40z" fill="#f0bd6d"/><ellipse cx="60" cy="29" rx="39" ry="6" fill="#38264f"/>',
    flower: '<g fill="#fff"><circle cx="86" cy="13" r="6.500"/><circle cx="94" cy="19" r="6.500"/><circle cx="91" cy="28" r="6.500"/><circle cx="81" cy="28" r="6.500"/><circle cx="78" cy="19" r="6.500"/></g><circle cx="86" cy="21" r="5.500" fill="#f0bd6d"/>',
    egg: '<path d="M36 24c-3-8 6-12 14-12 5-7 20-6 23 0 9-1 15 6 10 13-5 6-13 3-18 7-7 4-13 0-17-2-6 0-11-1-12-6z" fill="#fff"/><circle cx="61" cy="19" r="7.500" fill="#f5b02e"/><circle cx="58.500" cy="16.500" r="2" fill="#ffe6a8"/>',
    halo: `<ellipse cx="60" cy="9" rx="22" ry="5.500" ${line} stroke="#f7d774" stroke-width="4.500"/>`,
    horns: '<path d="M41 27C36 20 36 11 41 5c2 8 7 12 13 16zM79 27c5-7 5-16 0-22-2 8-7 12-13 16z" fill="#e84a64"/>',
    shades: `<path d="M27 46h28v6c0 8-6 13-14 13s-14-5-14-13zM65 46h28v6c0 8-6 13-14 13s-14-5-14-13z" fill="#1d1522"/><path d="M53 48h14M27 48l-8-3M93 48l8-3" ${line} stroke="#1d1522" stroke-width="4"/><path d="m33 57 8-8M71 57l8-8" ${line} stroke="#fff" stroke-width="2.500" opacity=".7"/>`,
  };
  const NECK = {
    bell: `<path d="M34 78c12 13 40 13 52 0" ${line} stroke="#e84a64" stroke-width="6"/><circle cx="60" cy="92" r="6.500" fill="#f0bd6d"/><path d="M55 92h10M60 92v5" ${line} stroke="#8a5520" stroke-width="2"/>`,
    scarf: `<path d="M74 86l9 26" ${line} stroke="#a81f38" stroke-width="13"/><path d="M33 80c13 13 41 13 54 0" ${line} stroke="#e84a64" stroke-width="13"/>`,
    tie: '<path d="M54 84h12l-3 7 6 19-9 8-9-8 6-19z" fill="#3b4fa0"/>',
    cloth: '<path d="M32 77c16 12 40 12 56 0L61 108z" fill="#3f9a5a"/><g fill="#e2f5ea"><circle cx="52" cy="89" r="2"/><circle cx="67" cy="89" r="2"/><circle cx="60" cy="98" r="2"/></g>',
    pearls: '<g fill="#fff" stroke="#d9c4cf"><circle cx="38" cy="82" r="4"/><circle cx="47" cy="87" r="4"/><circle cx="56" cy="89.500" r="4"/><circle cx="65" cy="89.500" r="4"/><circle cx="74" cy="87" r="4"/><circle cx="83" cy="82" r="4"/></g>',
  };
  const ITEM = {
    toast: '<path d="M-9-14H9c5 0 7 3 7 6s-2 5-4 5v13c0 2-1 3-3 3H-9c-2 0-3-1-3-3V-3c-2 0-4-2-4-5s2-6 7-6z" fill="#f8e4bf" stroke="#b8732f" stroke-width="3"/>',
    fish: '<path d="M-18 0C-11-10 3-10 9-2l7-6c2-1 3 0 2 2l-2 6 2 6c1 2 0 3-2 2L9 2C3 10-11 10-18 0z" fill="#7fb6e6"/><circle cx="-11" cy="-2" r="1.800" fill="#17304a"/>',
    pad: '<path d="M-12-9h24c6 0 9 7 9 14 0 6-7 7-9 2l-3-3H-9l-3 3c-2 5-9 4-9-2 0-7 3-14 9-14z" fill="#33283a"/><path d="M-11-5v7M-14.500-1.500h7" stroke="#fff" stroke-width="2.200"/><circle cx="9" cy="-4" r="2" fill="#e84a64"/><circle cx="13" cy="0" r="2" fill="#f0bd6d"/>',
    tea: '<path d="M3-20 0-10" stroke="#e84a64" stroke-width="3"/><path d="M-10-11h20L7 13H-7z" fill="#e7bd94"/><path d="M-11-13h22v4h-22z" fill="#fff"/><g fill="#40241a"><circle cx="-4" cy="9" r="2.200"/><circle cx="1" cy="8" r="2.200"/><circle cx="5" cy="9.500" r="2"/><circle cx="-1" cy="4" r="2"/></g>',
    heart: '<path d="M0 13C-20-1-16-14-8-14c4 0 7 3 8 6 1-3 4-6 8-6 8 0 12 13-8 27z" fill="#e84a64"/>',
    yarn: `<circle r="13" fill="#b79ad6"/><path d="M-11-6C-4-9 6-6 11 5M-13 1c8-3 17 0 20 9M-5-12c8 0 15 5 17 11M11 8c8 4 10 0 14 4" ${line} stroke="#7d5fa3" stroke-width="2.200"/>`,
    gift: '<rect x="-13" y="-7" width="26" height="20" rx="2" fill="#3f9a5a"/><path d="M-2.500-7h5v20h-5zM-13 0h26v4h-26z" fill="#f8e4bf"/><path d="M0-7C-10-9-10-17-5-16c3 1 5 6 5 9 0-3 2-8 5-9 5-1 5 7-5 9z" fill="#e84a64"/>',
  };
  const star = (x, y, k, f) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0-6 1.700-1.700 6 0 1.700 1.700 0 6-1.700 1.700-6 0-1.700-1.700z" fill="${f}"/>`;
  const HEADPAT = {
    tabby: (d) => `<path d="M60 24v12M49 25l2 10M71 25l-2 10M20 50l9 3M20 60h8M100 50l-9 3M100 60h-8" ${line} stroke="${d}" stroke-width="4.500"/>`,
    calico: (d, p, q) => `<path d="M75 26 94 8c3-4 8-2 8 3l-3 35c4 14-14 20-21 8-4-7-16-14-17-32z" fill="${p}"/><path d="M19 56c-2-14 4-24 13-29 8 5 8 15 1 21-4 4-9 4-14 8z" fill="${q}"/>`,
    tux: (d, p, q, w) => `<path d="M60 34c3 13 26 17 24 34-5 11-14 16-24 16s-19-5-24-16c-2-17 21-21 24-34z" fill="${w}"/>`,
    siam: (d) => `<ellipse cx="60" cy="62" rx="25" ry="19" fill="${d}" opacity=".6"/>`,
    spots: (d) => `<g fill="${d}"><circle cx="38" cy="33" r="5.500"/><circle cx="82" cy="31" r="4.500"/><circle cx="94" cy="48" r="4"/><circle cx="60" cy="29" r="3.500"/><circle cx="25" cy="50" r="3.500"/></g>`,
    stars: (d, p, q, w, l) => star(40, 32, .8, l) + star(80, 30, 1, l) + star(60, 34, .6, l) + star(95, 58, .6, l),
  };
  const BODYPAT = {
    tabby: { sit: 'M32 92l9 4M29 106l10 3M29 120l9 2M88 92l-9 4M91 106l-10 3M91 120l-9 2', loaf: 'M17 104l10 4M14 118l10 2M103 104l-10 4M106 118l-10 2M50 92', lie: 'M66 91l2 11M80 91v11M94 95l-3 10', sleep: 'M58 83l2 9M74 83v9M90 87l-3 9M103 95l-6 7' },
    calico: { sit: 'M90 132c2-14 0-32-6-46-8 6-12 22-6 32 2 6 4 10 5 14z', loaf: 'M108 132c2-20-6-36-20-43-8 10-8 28 2 34 4 3 8 6 9 9z', lie: 'M72 88c16-2 30 6 38 20-10 10-30 6-36-4z', sleep: 'M66 80c20 0 38 8 46 20-14 10-40 4-48-8z' },
  };
  const face = (o, dark) => {
    const col = LOOK.eyes[o.eyes][1], ink = dark ? '#ffe6e2' : '#3a1820', st = `${line} stroke="${ink}" stroke-width="3.200"`;
    const eye = (x, c, k = 1) => `<ellipse cx="${x}" cy="52" rx="${8 * k}" ry="${9.5 * k}" fill="#fff"/><ellipse cx="${x}" cy="53" rx="${6 * k}" ry="${8 * k}" fill="${c}"/><ellipse cx="${x}" cy="53" rx="2.600" ry="5" fill="#2a0a12"/><circle cx="${x + 2.5}" cy="49" r="2.300" fill="#fff"/>`;
    const two = k => eye(42, col, k) + eye(78, o.eyes === 'odd' ? '#d98a1c' : col, k);
    const shut = x => `<path d="M${x - 8} 52c4 5.500 12 5.500 16 0" ${st}/>`, arc = x => `<path d="M${x - 8} 55c3-8.500 13-8.500 16 0" ${st}/>`;
    const heart = x => `<path transform="translate(${x} 53)" d="M0 10C-15 0-12-10-6-10c3 0 5 2 6 4 1-2 3-4 6-4 6 0 9 10-6 20z" fill="#e84a64"/>`;
    return {
      open: () => two(), wink: () => eye(42, col) + arc(78) + '<path d="M56 69.500c0 9 8 9 8 0z" fill="#ef6f80"/>', happy: () => arc(42) + arc(78), shut: () => shut(42) + shut(78),
      sly: () => two() + `<path d="M33 41.500h18v9H33zM69 41.500h18v9H69z" fill="${o.$c}"/><path d="M33 50.500h18M69 50.500h18" ${st}/>`,
      wow: () => [42, 78].map(x => `<circle cx="${x}" cy="52" r="10.500" fill="#fff"/><circle cx="${x}" cy="52" r="3" fill="${col}"/>`).join(''),
      love: () => heart(42) + heart(78), grumpy: () => two() + `<path d="m32 40 17 6M88 40l-17 6" ${line} stroke="${ink}" stroke-width="4"/>`,
    }[o.look]() + `<ellipse cx="29" cy="65" rx="7" ry="4" fill="#ef7f8b" opacity=".75"/><ellipse cx="91" cy="65" rx="7" ry="4" fill="#ef7f8b" opacity=".75"/><path d="M57 62h6l-3 3.500z" fill="#ef7f8b"/><path d="${o.look === 'grumpy' ? 'M52 72c2-4 14-4 16 0' : o.look === 'wow' ? 'M57 71a3 3.500 0 1 0 6 0 3 3.500 0 1 0-6 0' : 'M52 68c2 4 7 4 8-1 1 5 6 5 8 1'}" ${line} stroke="${ink}" stroke-width="2.400"/>`;
  };
  return raw => {
    const o = { ...raw }, siam = o.pat === 'siam';
    let [, c, d, l] = LOOK.fur[o.fur];
    const deep = d, dark = !siam && ['black', 'space', 'choco'].includes(o.fur);
    if (siam) { d = c; c = l; l = '#fffaf5'; }
    const white = o.fur === 'white' ? '#b9adb5' : '#fff6ee', p = o.fur === 'ginger' ? '#5a3a3a' : '#dd8a3a', q = ['black', 'space'].includes(o.fur) ? '#f8e4bf' : '#4e3d55';
    const socks = o.pat === 'socks' || o.pat === 'tux', paw = siam ? deep : socks ? white : c, tail = siam ? deep : d, ear = siam ? deep : c;
    if (o.pat === 'tux') l = white;
    o.$c = c;
    if (o.pose === 'sleep') o.look = 'shut';
    const pose = o.pose, back = pose === 'back', shape = pose === 'wave' || back ? 'sit' : pose;
    const bt = BODYPAT.tabby[shape], bc = BODYPAT.calico[shape];
    const marks = o.pat === 'tabby' ? `<path d="${bt}" ${line} stroke="${d}" stroke-width="4.500"/>` : o.pat === 'calico' ? `<path d="${bc}" fill="${p}"/>`
      : o.pat === 'spots' ? `<g fill="${d}">${{ sit: [[36, 104, 5], [84, 98, 5], [87, 116, 4]], loaf: [[20, 112, 6], [100, 106, 6], [92, 122, 4]], lie: [[70, 100, 6], [90, 106, 5], [80, 118, 4]], sleep: [[70, 90, 6], [92, 98, 5], [80, 106, 4]] }[shape].map(x => `<circle cx="${x[0]}" cy="${x[1]}" r="${x[2]}"/>`).join('')}</g>`
      : o.pat === 'stars' ? { sit: [[36, 104, .9], [85, 100, 1.1], [86, 118, .7]], loaf: [[20, 112, 1], [100, 106, 1.2], [94, 122, .7]], lie: [[70, 100, 1.1], [92, 106, .9]], sleep: [[72, 90, 1.1], [94, 98, .9]] }[shape].map(x => star(x[0], x[1], x[2], l)).join('') : '';
    const tip = socks ? white : tail;
    const curl = (path, w = 11) => `<path d="${path}" ${line} stroke="${tail}" stroke-width="${w}"/>`;
    const foot = (x, y = 127) => `<ellipse cx="${x}" cy="${y}" rx="10" ry="6.500" fill="${paw}"/>`;
    const belly = `<path d="M44 132c-3-22 4-36 16-36s19 14 16 36z" fill="${l}"/>`;
    const trunk = `<path d="M28 132c-5-38 10-60 32-60s37 22 32 60z" fill="${c}"/>`;
    const hold = (x, y, k = 1) => o.item === 'none' ? '' : `<g transform="translate(${x} ${y}) scale(${k})">${ITEM[o.item]}</g>`;
    const B = {
      sit: [curl('M84 121c30 6 36-22 22-40') + trunk + belly + marks, 'translate(0 0)', hold(60, 112) + foot(47) + foot(73)],
      wave: [curl('M84 121c30 6 36-22 22-40') + trunk + belly + marks, 'translate(0 0)', `<path d="M36 106C22 102 15 92 14 80" ${line} stroke="${c}" stroke-width="14"/><circle cx="14" cy="77" r="9" fill="${paw}"/><circle cx="14" cy="78" r="4" fill="#f3a3ab"/>` + hold(64, 112) + foot(47) + foot(73)],
      loaf: [`<path d="M12 132c-5-30 14-46 48-46s53 16 48 46z" fill="${c}"/>` + marks + curl('M96 126c18 2 20-12 12-20', 10), 'translate(0 28)', hold(60, 121, .85)],
      lie: [curl('M100 124c16-6 14-30 0-34', 10) + `<path d="M26 132c-6-34 18-46 48-45 26 1 42 20 36 45z" fill="${c}"/>` + marks, 'translate(-2 46) scale(.78)', foot(20) + foot(46) + hold(82, 118, .85)],
      sleep: [`<ellipse cx="63" cy="106" rx="54" ry="26" fill="${c}"/>` + marks, 'translate(-6 50) scale(.76)', curl('M112 106c2 24-42 27-70 19') + `<circle cx="42" cy="125" r="5.500" fill="${tip}"/>` + hold(100, 119, .7) + `<path d="M84 60h10L84 72h10M102 40h7l-7 9h7" ${line} stroke="#e84a64" stroke-width="3.500"/>`],
      back: [trunk + marks, 'translate(0 0)', curl('M58 124c34 12 52-6 46-32') + hold(22, 118, .8)],
    }[pose];
    const hp = HEADPAT[o.pat]?.(back ? deep : d === c ? deep : siam ? deep : d, p, q, white, l) || '';
    const head = `<path d="M21 52 18 11c0-5 5-7 8-3l19 18h30L94 8c3-4 8-2 8 3l-3 41z" fill="${ear}"/>${back ? '' : '<path d="m27 33-1-14 12 11zM93 33l1-14-12 11z" fill="#f3a3ab"/>'}<ellipse cx="60" cy="53" rx="42" ry="31" fill="${c}"/>${back && (o.pat === 'tux' || siam) ? '' : hp}${back ? '' : face(o, dark)}`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 132" width="120" height="132" aria-hidden="true">${B[0]}<g transform="${B[1]}">${NECK[o.neck] || ''}${head}${back && o.head === 'shades' ? '' : HAT[o.head] || ''}</g>${B[2]}</svg>`;
  };
})();

/* Места. Координаты сидений: x, y пола, размер, 1 если кот внутри коробки или тостера */
const PLACES = (() => {
  const st = (n, w, h, f, seed = 1) => Array.from({ length: n }, (_, i) => `<circle cx="${((i * .618 * seed) % 1 * w).toFixed(1)}" cy="${((i * i * .137 + .07 * seed) % 1 * h).toFixed(1)}" r="${i % 3 ? 1.3 : 2.3}" fill="${f}"/>`).join('');
  const lights = (y, bend) => { let s = `<path d="M0 ${y}Q100 ${y + bend} 200 ${y}T400 ${y}" fill="none" stroke="#1d1522" stroke-width="2"/>`; for (let i = 0; i < 12; i++) { const x = 18 + i * 33, u = (x % 200) / 200, k = 2 * u * (1 - u) * bend * (x < 200 ? 1 : -1); s += `<circle class="tw" style="animation-delay:${(i % 4) * .5}s" cx="${x}" cy="${(y + k + 5).toFixed(1)}" r="5" fill="${['#f0bd6d', '#e84a64', '#7fb6e6', '#97cdb0'][i % 4]}"/>`; } return s; };
  const box = (x, y, w, h) => `<path d="M${x - 6} ${y}h${w + 12}l-6 12H${x}z" fill="#b97b3d"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#d79c59"/><path d="M${x + w / 2 - 9} ${y}h18v18h-18z" fill="#f0d3a3"/>`;
  const inside = (x, y, w) => `<path d="M${x} ${y}l10-26h${w - 20}l10 26z" fill="#94602b"/>`;
  return {
    win: { n: 'Подоконник', seats: [[72, 262, .82], [200, 262, .82], [328, 262, .82], [72, 406, .86], [200, 406, .86], [328, 406, .86]],
      bg: `<rect width="400" height="440" fill="#3d2b4d"/><rect x="26" y="14" width="348" height="250" rx="8" fill="#f8e4bf"/><rect x="38" y="26" width="324" height="236" fill="#1b1636"/><g transform="translate(40 28)">${st(40, 320, 150, '#f7e6ea')}</g><circle cx="292" cy="82" r="34" fill="#f8e4bf"/><circle cx="279" cy="74" r="6" fill="#e5cb9d"/><circle cx="300" cy="94" r="9" fill="#e5cb9d"/><path d="M38 262v-70h34v-30h38v44h28v-62h42v76h30v-50h46v28h30v-54h40v36h36v82z" fill="#2c2350"/><g fill="#f0bd6d"><path d="M80 172h8v8h-8zM96 188h8v8h-8zM146 156h8v8h-8zM162 176h8v8h-8zM222 182h8v8h-8zM296 166h8v8h-8zM312 184h8v8h-8zM340 200h8v8h-8z"/></g><path d="M196 26h8v236h-8z" fill="#f8e4bf"/><rect x="14" y="258" width="372" height="24" rx="6" fill="#fff4e4"/><g fill="#59446c">${[70, 106, 142, 178, 214, 250, 286].map(x => `<rect x="${x}" y="296" width="26" height="78" rx="10"/>`).join('')}</g><rect y="380" width="400" height="60" fill="#7a4c30"/><ellipse cx="200" cy="412" rx="194" ry="26" fill="#b5243f"/><ellipse cx="200" cy="412" rx="170" ry="19" fill="none" stroke="#f7b9bb" stroke-width="3" stroke-dasharray="10 9"/>`,
      fg: `<path d="M0 0h52c4 70-10 150-46 250H0zM400 0h-52c-4 70 10 150 46 250h6z" fill="#b5243f"/><path d="M16 0c4 70-2 140-12 220M34 0c4 60-4 120-18 190M384 0c-4 70 2 140 12 220M366 0c-4 60 4 120 18 190" fill="none" stroke="#8f1a31" stroke-width="4"/><rect width="400" height="14" fill="#f0bd6d"/>` },
    sofa: { n: 'Диван', seats: [[116, 168, .7], [284, 168, .7], [84, 292, .9], [200, 292, .9], [316, 292, .9], [104, 408, .76], [296, 408, .76]],
      bg: `<rect width="400" height="440" fill="#7a2140"/><g fill="#8b2b4c">${Array.from({ length: 24 }, (_, i) => `<circle cx="${(i % 6) * 72 + (Math.floor(i / 6) % 2) * 36 + 10}" cy="${Math.floor(i / 6) * 46 + 22}" r="7"/>`).join('')}</g><g transform="rotate(-4 200 60)"><rect x="166" y="22" width="68" height="78" rx="4" fill="#f0bd6d"/><rect x="174" y="30" width="52" height="62" fill="#2b2130"/><path d="M182 48c0-3 3-4 5-2l6 5h14l6-5c2-2 5-1 5 2v18c0 8-8 15-18 15s-18-7-18-15z" fill="#f7b9bb"/></g><path d="M372 90 384 330h-24z" fill="#4a1328"/><path d="M340 98 356 44h34l14 54z" fill="#f8e4bf"/><ellipse cx="372" cy="100" rx="56" ry="10" fill="#ffe9b8" opacity=".35"/><rect y="352" width="400" height="88" fill="#4a1328"/><rect x="24" y="164" width="352" height="160" rx="36" fill="#d43f5a"/><path d="M142 172v110M258 172v110" stroke="#b02c46" stroke-width="5"/><rect x="36" y="270" width="328" height="76" rx="18" fill="#e84a64"/><ellipse cx="200" cy="424" rx="188" ry="22" fill="#f7b9bb"/><ellipse cx="200" cy="424" rx="160" ry="14" fill="#f3a3ab"/>`,
      fg: `<rect x="4" y="222" width="42" height="140" rx="20" fill="#f0627a"/><rect x="354" y="222" width="42" height="140" rx="20" fill="#f0627a"/>` },
    kit: { n: 'Кухня', seats: [[70, 138, .72], [190, 138, .72], [334, 124, .74], [62, 300, .8], [190, 312, .86, 1], [90, 408, .72], [216, 408, .72]],
      bg: `<rect width="400" height="440" fill="#f3c981"/><g stroke="#e3b264" stroke-width="3">${[48, 96, 144, 192, 240, 288].map(y => `<path d="M0 ${y}h400"/>`).join('')}${[50, 100, 150, 200, 250, 300, 350].map(x => `<path d="M${x} 0v300"/>`).join('')}</g><rect x="14" y="136" width="238" height="14" rx="5" fill="#8a4f22"/><path d="M36 150v18M230 150v18" stroke="#6b3a16" stroke-width="7"/><rect x="278" y="122" width="112" height="300" rx="14" fill="#fff4e4"/><path d="M278 236h112" stroke="#dcc9b3" stroke-width="4"/><path d="M292 180v34M292 256v46" stroke="#b5243f" stroke-width="7" stroke-linecap="round"/><path transform="translate(352 278)" d="M0 13C-20-1-16-14-8-14c4 0 7 3 8 6 1-3 4-6 8-6 8 0 12 13-8 27z" fill="#e84a64"/><rect y="298" width="272" height="16" fill="#8a4f22"/><rect y="314" width="272" height="96" fill="#b5243f"/><path d="M136 314v96" stroke="#8f1a31" stroke-width="4"/><circle cx="124" cy="336" r="5" fill="#f0bd6d"/><circle cx="148" cy="336" r="5" fill="#f0bd6d"/><rect y="408" width="400" height="32" fill="#6b3a16"/><rect x="136" y="240" width="108" height="30" rx="10" fill="#4a3a48"/>`,
      fg: `<path d="M126 268c0-12 8-20 20-20h2c-2 8 8 14 42 14s44-6 42-14h2c12 0 20 8 20 20v34H126z" fill="#ded5da"/><rect x="122" y="292" width="136" height="10" rx="4" fill="#2b2130"/><rect x="246" y="262" width="12" height="20" rx="5" fill="#2b2130"/>` },
    roof: { n: 'Крыша', seats: [[62, 142, .72], [172, 214, .78], [288, 214, .78], [76, 344, .84], [200, 344, .84], [324, 344, .84]],
      bg: `<rect width="400" height="440" fill="#17122e"/>${st(60, 400, 220, '#f7e6ea')}<circle cx="252" cy="104" r="78" fill="#f8e4bf"/><circle cx="222" cy="82" r="13" fill="#e8cfa2"/><circle cx="282" cy="124" r="18" fill="#e8cfa2"/><circle cx="246" cy="142" r="8" fill="#e8cfa2"/><path d="M0 240V170h20v-20h30v90zM400 240v-60h-30v-24h-26v84z" fill="#241c45"/><rect x="24" y="140" width="78" height="120" fill="#5b2438"/><path d="M24 172h78M24 200h78M50 142v30M78 172v28M44 200v30" stroke="#7a3650" stroke-width="3"/><rect x="16" y="138" width="94" height="14" rx="4" fill="#7a3650"/><path d="M110 210h230l60 70v160H0V280z" fill="#8d3150"/><g fill="none" stroke="#6d2340" stroke-width="4">${[250, 290, 330, 370, 410].map((y, r) => `<path d="M${r % 2 ? -20 : 0} ${y}${'q20 20 40 0'.repeat(11)}"/>`).join('')}</g><rect x="102" y="206" width="246" height="14" rx="7" fill="#b34a68"/><path d="M0 340h400v12H0z" fill="#6d2340"/>`,
      fg: `<g transform="translate(0 392)">${lights(0, 40)}</g>` },
    box: { n: 'Коробки', seats: [[72, 178, .8, 1], [200, 178, .8, 1], [328, 178, .8, 1], [72, 372, .8, 1], [200, 372, .8, 1], [328, 372, .8, 1]],
      bg: `<rect width="400" height="440" fill="#f8e4bf"/><g fill="#efd3a2"><path d="M0 0h400v40H0z"/></g><rect x="8" y="20" width="10" height="420" fill="#8a7f94"/><rect x="382" y="20" width="10" height="420" fill="#8a7f94"/><rect y="216" width="400" height="12" fill="#6f6480"/><rect y="410" width="400" height="30" fill="#c79a62"/>${[20, 148, 276].map(x => inside(x, 144, 104) + inside(x, 338, 104)).join('')}`,
      fg: `${[144, 338].map(y => [20, 148, 276].map(x => box(x, y, 104, 72)).join('')).join('')}`, txt: ['ХРУПКО', 'НЕ РЫБА', 'ТУТ ХЛЕБ', 'НЕ КОТ', 'ОТ YALL', 'МЯУ'] },
    tree: { n: 'Когтеточка', seats: [[106, 142, .8], [290, 192, .8], [106, 280, .8], [292, 326, .8], [84, 408, .78], [212, 408, .78]],
      bg: `<rect width="400" height="440" fill="#f7b9bb"/><g fill="#f3a3ab">${[[40, 40], [340, 60], [200, 30], [370, 250], [200, 230], [30, 210]].map(([x, y]) => `<g transform="translate(${x} ${y})"><ellipse cx="-12" rx="5" ry="7"/><ellipse cx="-4" cy="-10" rx="5" ry="7"/><ellipse cx="7" cy="-10" rx="5" ry="7"/><ellipse cx="15" rx="5" ry="7"/><ellipse cx="1" cy="9" rx="11" ry="9"/></g>`).join('')}</g><rect y="400" width="400" height="40" fill="#cf6f80"/>${[[92, 142, 270], [278, 192, 218]].map(([x, y, h]) => `<rect x="${x}" y="${y}" width="28" height="${h}" fill="#f0d3a3"/><path d="${Array.from({ length: Math.floor(h / 12) }, (_, i) => `M${x} ${y + 10 + i * 12}l28-6`).join('')}" stroke="#d1a566" stroke-width="3"/>`).join('')}<rect x="16" y="404" width="368" height="22" rx="10" fill="#8f1a31"/>${[[106, 142], [290, 192], [106, 280], [292, 326]].map(([x, y]) => `<rect x="${x - 72}" y="${y - 6}" width="144" height="22" rx="11" fill="#b5243f"/><rect x="${x - 72}" y="${y - 6}" width="144" height="9" rx="4.500" fill="#e84a64"/>`).join('')}<path d="M200 0v96" stroke="#8f1a31" stroke-width="3"/><g transform="translate(200 108)"><path d="M-18 0C-11-10 3-10 9-2l7-6c2-1 3 0 2 2l-2 6 2 6c1 2 0 3-2 2L9 2C3 10-11 10-18 0z" fill="#3b7fd0"/></g>`,
      fg: '' },
  };
})();

const Cats = window.Cats = (() => {
  const LAB = location.hostname === 'localhost' ? '-lab' : '', T = 'yall-cats-2' + LAB, HERE = 'yall-here-2' + LAB, NICK = /^[A-Za-z][A-Za-z0-9_]{3,31}$/;
  const own = (o, k) => typeof k === 'string' && Object.hasOwn(o, k);
  const clean = (s, n) => String(s ?? '').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069\ufeff]/g, ' ').replace(/(https?:\/\/|www\.|t\.me\/)\S*/gi, '').replace(/@\w+/g, '').replace(/\s+/g, ' ').trim().slice(0, n);
  const DEF = { fur: 'ginger', pat: 'tabby', eyes: 'green', look: 'open', pose: 'sit', head: 'none', neck: 'none', item: 'none' };
  const norm = o => {
    const c = { name: clean(o.name, 16) || 'Гость', say: clean(o.say, 60), tg: NICK.test(o.tg || '') ? o.tg : '' };
    for (const k in DEF) c[k] = own(LOOK[k], o[k]) ? o[k] : DEF[k];
    c.place = own(PLACES, o.place) ? o.place : 'sofa';
    c.seat = Number.isInteger(o.seat) && o.seat >= 0 && o.seat < PLACES[c.place].seats.length ? o.seat : 0;
    return c;
  };
  const YALL = { ...norm({ name: 'Yall', say: 'Это мой дом. Но места хватит всем.', fur: 'black', eyes: 'ruby', look: 'wink', head: 'bread', pat: 'none', place: 'sofa', seat: 3 }), id: 'yall', tg: 'yall2101', yall: true };
  const all = new Map(), here = new Map();
  let mine = null, draft = null, otab = 'fur', place = 'sofa', ready = false, failed = false;
  const nick = NICK.test(me.username || '') ? me.username : '';

  /* Кто где сидит: первый занял, следующий на то же место садится рядом */
  const seating = () => {
    const map = {}; for (const p in PLACES) map[p] = [];
    const put = (c, p, i) => map[p][i] ? false : (map[p][i] = c, true);
    put(YALL, 'sofa', 3);
    const late = [];
    for (const c of list()) if (!put(c, c.place, c.seat)) late.push(c);
    for (const c of late) for (const p of [c.place, ...Object.keys(PLACES)]) { const i = PLACES[p].seats.findIndex((_, i) => !map[p][i]); if (i >= 0) { put(c, p, i); break; } }
    return map;
  };
  const list = () => {
    const L = [...all.entries()].filter(([pk]) => !HIDDEN.includes(pk.slice(0, 8))).map(([pk, e]) => ({ ...e.c, id: pk.slice(0, 8), pk, at: e.at, me: pk === Net.pk }));
    if (mine && !L.some(c => c.me)) L.push({ ...mine, id: 'me', at: Infinity, me: true });
    return L.sort((a, b) => a.at - b.at);
  };
  const awake = c => c.yall || c.me || here.get(c.pk) > Date.now() - 95e3;
  const show = c => PLACES[c.place]?.seats[c.seat]?.[3] && !['sit', 'wave', 'back'].includes(c.pose) ? { ...c, pose: 'sit' } : c;

  const drawScenes = () => {
    const map = seating();
    $('scenes').innerHTML = Object.entries(PLACES).map(([p, P]) => `<div class="scene" data-p="${p}"><h3>${P.n}</h3><div class="pic"><svg viewBox="0 0 400 440" aria-hidden="true">${P.bg}</svg>${P.seats.map(([x, y, s, b], i) => {
      const c = map[p][i], pos = `left:${(x - 60 * s) / 4}%;top:${(y - 132 * s) / 4.4}%;width:${30 * s}%`;
      return c ? `<button class="cat${awake(c) ? ' on' : ''}" data-id="${c.id}" style="${pos}">${catSvg(show({ ...c, place: p, seat: i }))}</button>` : `<button class="free${b ? ' in' : ''}" data-p="${p}" data-i="${i}" style="${pos}" aria-label="${P.n}: свободное место"><i>+</i></button>`;
    }).join('')}<svg class="fg" viewBox="0 0 400 440" aria-hidden="true">${P.fg}</svg>${P.seats.map(([x, y], i) => { const c = map[p][i]; return c ? `<span class="tag${c.me ? ' me' : ''}" style="left:${x / 4}%;top:${(y + 2) / 4.4}%">${c.tg ? icon('send') : ''}<b>${esc(c.name)}</b></span>` : P.txt ? `<span class="btxt" style="left:${x / 4}%;top:${(y + 10) / 4.4}%">${P.txt[i]}</span>` : ''; }).join('')}</div></div>`).join('');
  };
  const drawPeople = () => {
    const L = [YALL, ...list()];
    $('people').innerHTML = L.slice(0, 80).map(c => `<button data-id="${c.id}">${catSvg(c)}<span><b>${esc(c.name)}</b><i>${c.tg ? '@' + c.tg : esc(c.say || 'Мяу')}</i></span></button>`).join('');
    $('hcats').textContent = L.length > 1 ? `В доме ${L.length} ${plural(L.length, 'кот', 'кота', 'котов')}` : 'Садись к нам';
    $('hpeek').innerHTML = [...L.slice(-3), YALL].filter((c, i, a) => a.findIndex(x => x.id === c.id) === i).slice(0, 3).map(c => catSvg({ ...c, pose: 'sit' })).join('');
    $('mine').innerHTML = mine ? `<div>${catSvg(mine)}<p><b>${esc(mine.name)}</b><br>${mine.tg ? 'Телеграм показан: @' + mine.tg : 'Телеграм не показан'}</p></div><button class="btn" id="medit">Изменить кота</button>` : `<div>${catSvg(DEF)}<p><b>У тебя ещё нет кота</b><br>Собери своего и займи место.</p></div><button class="btn" id="medit">Собрать кота</button>`;
    $('medit').onclick = () => edit();
  };
  const online = () => {
    const n = [...here.values()].filter(t => t > Date.now() - 95e3).length;
    $('online').textContent = Net.up() ? `Сейчас здесь ${Math.max(1, n)} ${plural(Math.max(1, n), 'гость', 'гостя', 'гостей')}. Нажми на кота или на свободное место.` : failed || ready ? 'Нет связи с домом. Попробую ещё раз сам.' : 'Ищу, кто дома…';
  };
  let dt; const draw = () => { clearTimeout(dt); dt = setTimeout(() => { drawScenes(); drawPeople(); online(); }, 60); };

  /* Вкладки мест */
  const chips = () => { $('places').innerHTML = Object.entries(PLACES).map(([p, P]) => `<button data-p="${p}" aria-pressed="${p === place}">${P.n}</button>`).join(''); };
  const mark = p => { if (p === place) return; place = p; $$('#places button').forEach(b => { const on = b.dataset.p === p; b.setAttribute('aria-pressed', on); if (on) $('places').scrollTo({ left: b.offsetLeft - 40, behavior: 'smooth' }); }); };
  const slide = (p, smooth = true) => { const s = $('scenes').querySelector(`[data-p=${p}]`); if (s) $('scenes').scrollTo({ left: s.offsetLeft - $('scenes').offsetLeft, behavior: smooth ? 'smooth' : 'instant' }); };
  $('places').onclick = e => { const b = e.target.closest('button'); if (b) { mark(b.dataset.p); slide(b.dataset.p); buzz('soft'); } };
  $('scenes').addEventListener('scroll', () => { const s = $('scenes'); if (s.scrollWidth <= s.clientWidth + 4) return; const w = s.firstElementChild.offsetWidth; const c = $$('.scene', s)[Math.round(s.scrollLeft / w)]; if (c) mark(c.dataset.p); }, { passive: true });

  /* Карточка */
  const fx = (el, n = 5) => { if (!el) return; for (let i = 0; i < n; i++) { const s = document.createElement('span'); s.className = 'fx'; s.innerHTML = icon('heart'); s.style.cssText = `left:${30 + Math.random() * 40}%;top:${10 + Math.random() * 30}%;--r:${Math.random() * 50 - 25}deg;--dx:${Math.random() * 60 - 30}px;animation-delay:${i * .07}s`; s.onanimationend = () => s.remove(); el.append(s); } };
  const find = id => id === 'yall' ? YALL : list().find(c => c.id === id);
  const card = id => {
    const c = find(id); if (!c) return;
    $('cardin').innerHTML = `<div class="big">${catSvg(c)}</div><h3>${esc(c.name)}</h3><p class="say">«${esc(c.say || 'Мяу')}»</p>${c.tg ? `<a class="tgp" href="https://t.me/${c.tg}" target="_blank" rel="noopener"><img src="https://t.me/i/userpic/320/${c.tg}.jpg" alt="" width="48" height="48"><span><b>@${c.tg}</b><i>${c.yall ? 'Канал yall.txt' : 'Открыть в Telegram'}</i></span>${icon('out')}</a>` : '<p class="hint">Телеграм не показан.</p>'}<div class="acts"><button class="btn" id="cpat">Погладить</button>${c.me ? '<button class="btn ghost" id="cedit">Изменить</button>' : ''}</div>${c.tg && !c.yall && !c.me ? '<p class="hint">Телеграм указал сам гость, приложение его не проверяет.</p>' : ''}${c.yall ? '' : `<small>${c.id}</small>`}`;
    const img = $('cardin').querySelector('.tgp img'); if (img) img.onerror = () => { img.hidden = true; };
    let last = 0;
    $('cpat').onclick = () => { if (Date.now() - last < 600) return; last = Date.now(); buzz('soft'); fx($('cardin').querySelector('.big')); if (c.pk && Net.up()) Net.say(HERE, JSON.stringify({ p: c.pk })); };
    if (c.me) $('cedit').onclick = () => { $('card').close(); edit(); };
    if (!$('card').open) $('card').showModal();
  };
  const tap = e => {
    const c = e.target.closest('[data-id]'); if (c) return card(c.dataset.id);
    const f = e.target.closest('.free'); if (!f) return;
    const spot = { place: f.dataset.p, seat: +f.dataset.i };
    if (!mine) return edit(spot);
    put({ ...mine, ...spot }); buzz('medium'); snack(`Твой кот теперь тут: ${PLACES[spot.place].n.toLowerCase()}`);
  };
  $('scenes').onclick = $('people').onclick = tap;

  /* Редактор */
  const drawPre = () => { $('pre').innerHTML = catSvg(draft); };
  const drawOpts = () => {
    $('otabs').innerHTML = Object.entries(LTABS).map(([k, n]) => `<button type="button" data-k="${k}" aria-pressed="${k === otab}">${n}</button>`).join('');
    $('opts').innerHTML = Object.entries(LOOK[otab]).map(([k, v]) => `<button type="button" data-v="${k}" aria-pressed="${draft[otab] === k}">${otab === 'fur' ? `<i style="background:linear-gradient(135deg,${v[1]} 60%,${v[3]} 60%)"></i>` : otab === 'eyes' ? `<i style="background:${k === 'odd' ? 'linear-gradient(90deg,#3b7fd0 50%,#d98a1c 50%)' : v[1]}"></i>` : catSvg({ ...draft, ...(otab === 'pose' ? {} : { pose: 'sit' }), [otab]: k })}<span>${v[0]}</span></button>`).join('');
  };
  $('otabs').onclick = e => { const b = e.target.closest('button'); if (!b) return; otab = b.dataset.k; const x = $('otabs').scrollLeft; drawOpts(); $('otabs').scrollLeft = x; $('opts').scrollTop = 0; };
  $('opts').onclick = e => { const b = e.target.closest('button'); if (!b) return; draft[otab] = b.dataset.v; const y = $('opts').scrollTop; drawPre(); drawOpts(); $('opts').scrollTop = y; buzz('soft'); };
  const roll = () => { for (const k in DEF) { const K = Object.keys(LOOK[k]); draft[k] = Math.random() < ({ head: .3, neck: .45, item: .5, pat: .15 }[k] || 0) ? 'none' : K[Math.floor(Math.random() * K.length)]; } };
  $('dice').onclick = () => { roll(); drawPre(); drawOpts(); buzz(); };
  function edit(spot) {
    draft = { ...(mine || norm({ ...DEF, name: '', ...freeSpot() })), ...spot };
    if (!mine) { roll(); draft.pose = 'sit'; }
    $('cname').value = mine ? mine.name : ''; $('csay').value = mine?.say || '';
    $('sittg').hidden = !nick; $('sittg').textContent = `Посадить и показать @${nick}`;
    $('sit').textContent = nick ? 'Посадить без Телеграма' : 'Посадить кота'; $('sit').classList.toggle('ghost', !!nick);
    $('gone').hidden = !mine;
    $('mknote').textContent = nick ? 'Кота увидят все гости приложения. Если показать Телеграм, по коту можно будет открыть твой профиль.' : inTg ? 'Кота увидят все гости приложения. Чтобы по нему открывался профиль, задай имя пользователя в настройках Telegram.' : 'Кота увидят все гости приложения. Привязать Телеграм можно, если открыть приложение в Telegram.';
    drawPre(); drawOpts(); $('maker').showModal();
  }
  const freeSpot = () => { const m = seating(); for (const p of [place, ...Object.keys(PLACES)]) { const i = PLACES[p].seats.findIndex((_, i) => !m[p][i]); if (i >= 0) return { place: p, seat: i }; } return { place, seat: 0 }; };
  const put = c => { mine = norm(c); save('cat', JSON.stringify(mine)); if (ready) push(); draw(); };
  const push = () => { const e = Net.keep(T, mine ? JSON.stringify(mine) : ''); if (mine) all.set(e.pubkey, { at: e.created_at, c: mine }); else all.delete(e.pubkey); };
  const sit = withTg => { put({ ...draft, name: $('cname').value, say: $('csay').value, tg: withTg ? nick : '' }); $('maker').close(); buzz('medium'); go('cats'); setTimeout(() => slide(mine.place), 120); snack(ready ? `${mine.name} на месте: ${PLACES[mine.place].n.toLowerCase()}` : 'Кот сохранён. Гости увидят его, когда появится связь.'); };
  $('sit').onclick = () => sit(false);
  $('sittg').onclick = () => sit(true);
  $('gone').onclick = () => { mine = null; save('cat', ''); if (ready) push(); draw(); $('maker').close(); snack('Кот ушёл гулять. Место свободно.'); };

  /* Сеть */
  const ping = () => { if (ready && document.visibilityState === 'visible') { Net.say(HERE, ''); here.set(Net.pk, Date.now()); online(); } };
  const boot = async () => {
    try { await Net.start(); } catch { failed = true; online(); return setTimeout(boot, 15000); }
    failed = false; ready = true;
    Net.watch(() => online());
    Net.sub('cats', { kinds: [Net.KEEP], '#t': [T], limit: 300 }, e => {
      const old = all.get(e.pubkey); if (old && old.at >= e.created_at) return;
      if (!e.content) { all.set(e.pubkey, { at: e.created_at, c: null }); all.delete(e.pubkey); return draw(); }
      let c; try { c = norm(JSON.parse(e.content)); } catch { return; }
      if (e.created_at > Date.now() / 1000 + 600) return;
      all.set(e.pubkey, { at: e.created_at, c });
      if (e.pubkey === Net.pk && !mine) { mine = c; save('cat', JSON.stringify(c)); }
      draw();
    });
    Net.sub('here', { kinds: [Net.LIVE], '#t': [HERE], since: Math.floor(Date.now() / 1000) - 5 }, e => {
      const fresh = !here.has(e.pubkey); here.set(e.pubkey, Date.now());
      if (fresh && e.pubkey !== Net.pk) setTimeout(ping, Math.random() * 2500);
      if (e.content) { let p; try { p = JSON.parse(e.content).p; } catch {} if (e.pubkey !== Net.pk && typeof p === 'string') { fx($('scenes').querySelector(`[data-id="${CSS.escape(p.slice(0, 8))}"]`), 4); if (p === Net.pk && mine) snack(`Кто-то погладил кота ${mine.name}`); } }
      if (fresh) draw(); else online();
    });
    if (mine) push();
    setTimeout(ping, 1500); setInterval(ping, 40000); draw();
  };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') ping(); });
  load('cat', v => { if (!v) return; try { const o = JSON.parse(v); mine = norm({ ...DEF, ...o, head: o.head || o.acc, ...(o.place ? {} : freeSpot()) }); if (ready) push(); draw(); } catch {} });
  when('cats', () => { $$('#places button').length || chips(); setTimeout(() => slide(place, false), 0); });
  chips(); drawScenes(); drawPeople(); online();
  return { boot, edit, card, clean, norm, DEF, YALL, get mine() { return mine; } };
})();
