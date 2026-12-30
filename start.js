'use strict';
/* Запуск: приветствие по имени кота, сеть и вход в комнату по ссылке */
if (Cats.mine) { $('hi').textContent = Cats.mine.name + ', привет!'; $('hi').hidden = false; }
const room = (tg?.initDataUnsafe?.start_param || new URLSearchParams(location.search).get('room') || '').replace(/^room_/, '');
go('home');
if (room) { go('cinema'); Cinema.join(room); }
(window.requestIdleCallback || (f => setTimeout(f, 300)))(() => Cats.boot());
