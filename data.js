// Всё, что можно менять без возни с кодом: друзья, песни, предсказания.

// ДРУЗЬЯ. Одна строка = один кот на полке. Друг присылает готовую строку из приложения,
// её надо просто вставить сюда.
// fur: black, ginger, white, grey, cream, rose    acc: none, bread, phones, bow
const FRIENDS = [
  // { name: 'Ник', fur: 'ginger', acc: 'bread', say: 'Я тут просто за хлебом' },
];

// ПЕСНИ. [название, исполнитель, id ролика на YouTube, запасной id]
// id - это буквы после watch?v= в ссылке.
const SONGS = {
  'nyan.mp3': [
    ['письмо', 'nyan.mp3', 'gD4Hw46xt5M'],
    ['дом', 'nyan.mp3', 'GJ-UVYEFeZI'],
    ['друзья и подруги', 'nyan.mp3', '53lmLj1UF2Q'],
    ['одинокие слуги', 'nyan.mp3', 'EPyy8YNczfE'],
    ['проклятый кузнец', 'nyan.mp3', '4RTlmb2GDW4'],
    ['бездомный король', 'nyan.mp3', 'lle5k70To1k'],
    ['Ты подожди', 'nyan.mp3', 'ROWvAIdxA-o'],
    ['снова страшно быть одному', 'nyan.mp3', 'wFqZAbq91Ys'],
    ['рисунки', 'nyan.mp3', 'K4oXveJK68Y'],
    ['Этою весной', 'nyan.mp3', 'OIzRUwZSPko', 'Z7eWxtsE-Us'],
    ['Dodge Back', 'nyan.mp3', '9iAC044F9sw'],
    ['Замок', 'nyan.mp3', '-NieIG0DL0A'],
    ['Дави на газ', 'nyan.mp3', 'RZrrL63Jo60'],
    ['Double Door', 'nyan.mp3', 'Cm-wq1djnzI'],
    ['Я не интроверт', 'nyan.mp3', 'hQEDuwYoJw8', 'MOMbIxFR0Y8'],
    ['Takoyaki', 'nyan.mp3', 'Dm5PJ4oJfTk', 'I5b0KXDaGJY'],
    ['У батарей', 'nyan.mp3', 'i157ibQEoJo'],
    ['Кот без хвоста', 'nyan.mp3', '0DYrlKsSsHA', '-yL549aaKpU'],
    ['Мёрзнут коты', 'nyan.mp3', 'BSvn0mSPGUY', 'G2FZ-qwQzOs'],
    ['Ты такой котёнок', 'nyan.mp3', '-VpSNOUZvc4', 'BOZcFio2Bho'],
    ['Хватит мне звонить', 'nyan.mp3', 'DwkHD7MPm3Q', 'da1rs0D5m9A'],
  ],
  'Из игр': [
    ['Fading Memories', 'HOYO-MiX', '1sMzuC4Yza0'],
    ['Unfinished Frescoes', 'HOYO-MiX', 'nd42f4D1iUg'],
    ['Creator', 'Lena Raine', 'Qtf8YFw8iZg'],
    ['Mobius', 'Alexey Omelchuk', 'Je57ULYT0SU'],
    ['Glorious Morning', 'Waterflame', '7T_YtklLyyo', 'DDFTaI6m6Rk'],
    ['Field of Memories', 'Waterflame', 'rVTzv9qLyko'],
    ['Arlekino', 'Atomic Heart, Geoffrey Day', 'QWsTDB3gZ0A'],
    ['Trava u Doma', 'Atomic Heart, Geoffrey Day', 'utrkSO68KrE'],
  ],
  'Электроника': [
    ['Veridis Quo', 'Daft Punk', 'TCd6PfxOy0Y', 'HhZaHf8RP6g'],
    ['summon', 'ptasinski, RJ Pasin', '6hHdPEF7kSU'],
    ['Flizzy', 'RJ Pasin', '3V0aQxN0h8o'],
    ["Beat Keep Rockin'", 'Starjunk 95', '3jtp0BDy_oE', 'jo3mKZrfCCs'],
    ['Triple Rush', 'K-391', 'W4zc5bP1mXc'],
    ['Antipixel', 'Panda Eyes', 'UKjkI_bWJq0'],
    ['Gossip', 'Juelz', 'rhwTU13Gb2c', 'ynRS4cfiYE0'],
    ['Rampant', 'Veilr', 'GebZsWCsvZ0', 'a6MMHS_QC3U'],
    ['Shelter', 'NoAki', '8YixEqHQLvw', 'omNK1saJKt4'],
  ],
  'Со словами': [
    ['Спортивные очки', 'Буерак', 'NoetXq20Kws', 'n3EvWofNgIw'],
    ['До скорой встречи!', 'Звери', 'DF6W1XD25Dc'],
    ['Девочка с каре', 'МУККА', 'poC4MRBQvkE'],
    ['Плачу на техно', 'CREAM SODA, ХЛЕБ', 'L1Snj1Pt-Hs'],
    ['Трудный возраст', 'Дора, ТРАВМА', 'GyVxk_JefMI'],
    ['Снегири', 'Иванушки International', 'kERm_zpO9Ng', 'Y20dypMy-s8'],
    ['Тихий огонек', 'Високосный Год', '4lHuosLvfEY', 'EKpgrKwCMxk'],
    ['Тёмная ночь', 'Марк Бернес', 'CqKyGYMH22I'],
    ['Homage', 'Mild High Club', 'oRGDhgITetc'],
  ],
};

// ПРЕДСКАЗАНИЯ ТОСТЕРА
const TOASTS = [
  'Сегодня тебе напишет тот, кому ты забыл ответить.',
  'Баг, который ты ищешь, сидит строкой выше.',
  'Поспи. Серьёзно, просто поспи.',
  'Следующая песня в плейлисте будет про тебя.',
  'Кто-то уже съел твою последнюю вкусняшку.',
  'Сохранись перед следующей дверью.',
  'Тебе повезёт с третьего раза. Может, с пятого.',
  'Завтра случится что-то мягкое и тёплое. Возможно, плед.',
  'Не спеши. Коты никогда не спешат и всё успевают.',
  'Твоя идея не странная. Она просто пришла раньше времени.',
  'В холодильнике ничего нового. Но ты всё равно проверишь.',
  'Скоро найдётся вещь, которую ты давно перестал искать.',
  'Позови друга в кооп. Он ждёт, что ты напишешь первым.',
  'Удача сегодня на стороне тех, кто пьёт воду.',
  'Хлеб всегда падает маслом вниз. Ты не упадёшь.',
  'Сделай десять минут. Дальше само пойдёт.',
  'Кто-то сегодня улыбнётся из-за твоего мема.',
  'Не читай старую переписку после полуночи.',
];
