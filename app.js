'use strict';

const services = [
  {
    name: 'Защитная плёнка', image: 'film', price: 65000, time: 'от 2 дней',
    detail: 'Закрываем капот, передний бампер, зеркала и фары прозрачной полиуретановой плёнкой. Она принимает на себя мелкие сколы и царапины. Плёнку для всего кузова рассчитываем отдельно.'
  },
  {
    name: 'Полировка кузова', image: 'polish', price: 18000, time: 'от 1 дня',
    detail: 'Измеряем толщину лака и подбираем пасту на тестовом участке. Убираем следы моек и мелкие царапины, затем проверяем блеск под направленным светом.'
  },
  {
    name: 'Керамика', image: 'ceramic', price: 24000, time: 'от 1 дня',
    detail: 'Обезжириваем кузов и наносим два слоя керамического состава. Даём покрытию закрепиться в чистом боксе. На гладкой поверхности вода собирается в капли, а грязь легче смывается.'
  },
  {
    name: 'Детейлинг салона', image: 'interior', price: 14000, time: 'от 8 часов',
    detail: 'Очищаем обивку, ковры и потолок, проходим кистями стыки панелей и дефлекторы. Подбираем составы под каждый материал, обрабатываем кожу кондиционером и полностью сушим салон.'
  }
];

const projects = [
  {
    name: 'Porsche 911 GT3', image: 'porsche', label: 'Оклейка защитной плёнкой', ids: [0], type: 0, time: '2 дня',
    detail: 'Перед летними поездками владелец хотел защитить заводскую краску от камней. Оклеили передний бампер, капот, фары и зеркала, завели края плёнки под кромки деталей.'
  },
  {
    name: 'BMW M4 Competition', image: 'bmw', label: 'Полировка и керамика', ids: [1, 2], type: 0, time: '3 дня',
    detail: 'После зимы серебристый металлик потерял глубину. В два прохода убрали сетку мелких царапин и нанесли керамику. Под направленным светом на кузове снова видны чёткие линии отражений.'
  },
  {
    name: 'Mercedes-AMG G 63', image: 'mercedes', label: 'Керамика и уход за салоном', ids: [2, 3], type: 2, time: '2 дня',
    detail: 'Обновили покрытие чёрного кузова и привели в порядок салон после долгой поездки. Очистили перфорацию сидений, вернули коже матовую фактуру и нанесли защитный состав.'
  }
];

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const icon = name => `<svg aria-hidden="true"><use href="#${name}"/></svg>`;
const money = value => new Intl.NumberFormat('ru-RU').format(value) + ' ₽';
const two = n => String(n).padStart(2, '0');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const modal = $('dialog');
const content = $('#content');

function setMenu(open) {
  $('header').classList.toggle('open', open);
  $('.menu').setAttribute('aria-expanded', open);
}
$('.menu').onclick = () => setMenu(!$('header').classList.contains('open'));
document.addEventListener('click', event => {
  if (!event.target.closest('.menu')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') setMenu(false);
  if (!modal.open && scrollY < 150 && ['ArrowLeft', 'ArrowRight'].includes(event.key)) {
    changeSlide(event.key === 'ArrowRight' ? 1 : -1);
  }
});
function updateScroll() {
  $('header').classList.toggle('scrolled', scrollY > 24);
  if (scrollY <= innerHeight * 1.3) {
    $('.stage').style.setProperty('--depth', reduced.matches ? '0px' : scrollY * .17 + 'px');
  }
}
updateScroll();
window.addEventListener('scroll', updateScroll, {passive: true});
reduced.addEventListener('change', updateScroll);

let current = 0;
const slides = $$('.scene');
function changeSlide(step) {
  current = (current + step + projects.length) % projects.length;
  slides.forEach((slide, i) => slide.classList.toggle('active', i === current));
  $('.counter strong').textContent = two(current + 1);
  $('.counter i').style.transform = `translateX(${current * 100}%)`;
  $('.feature strong').textContent = projects[current].name;
  $('.feature small').textContent = projects[current].label;
  if (!reduced.matches) $('.feature span').animate([{opacity: 0, transform: 'translateY(8px)'}, {opacity: 1, transform: 'none'}], 420);
}
$('.prev').onclick = () => changeSlide(-1);
$('.next').onclick = () => changeSlide(1);
$('.feature').onclick = () => showDetails(projects[current]);
let touch;
$('.hero').addEventListener('touchstart', event => { touch = event.touches[0]; }, {passive:true});
$('.hero').addEventListener('touchend', event => {
  const end = event.changedTouches[0];
  const dx = end.clientX - touch.clientX;
  if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(end.clientY - touch.clientY) * 1.5) changeSlide(dx < 0 ? 1 : -1);
}, {passive:true});

function renderTiles(list, selector) {
  list.forEach((item, index) => {
    const button = document.createElement('button');
    button.className = 'tile reveal';
    button.style.setProperty('--delay', index * .075 + 's');
    button.innerHTML = `<div class="photo">
      <img src="assets/${item.image}.webp" alt="" loading="lazy">
      <span class="circle">${icon('up')}</span>
    </div><h3>${item.name}</h3><p>${item.label || 'от ' + money(item.price)}</p>`;
    button.onclick = () => showDetails(item);
    $(selector).append(button);
  });
}
renderTiles(services, '.services');
renderTiles(projects, '.projects');

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.remove('waiting');
      observer.unobserve(entry.target);
    }
  });
}, {threshold:.08});
$$('.reveal').forEach(element => {
  if (reduced.matches) return;
  element.classList.add('waiting');
  observer.observe(element);
});

function show(html, film = false) {
  modal.classList.toggle('film', film);
  content.innerHTML = html;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
  $('.close').focus({preventScroll: true});
}
$('.close').onclick = () => modal.close();
modal.addEventListener('click', event => {
  if (event.target === modal) modal.close();
});
modal.addEventListener('close', () => { content.replaceChildren(); });

function showDetails(item) {
  const ids = item.ids || [services.indexOf(item)];
  const type = item.type || 0;
  const price = total(ids, type);
  show(`<div class="cover ${item.ids ? 'car' : ''}"><img alt="" src="assets/${item.image}.webp"></div>
    <div class="panel">
      <h2 id="modal-heading">${item.name}</h2>
      <p>${item.detail}</p>
      <div class="summary"><strong>${item.ids ? '' : 'от '}${money(price)}</strong> ${item.time}</div>
      <button class="primary">${item.ids ? 'Рассчитать похожий проект' : 'Рассчитать стоимость'} ${icon('up')}</button>
    </div>`);
  $('.panel .primary').onclick = () => calculator(ids, type);
}

const classes = ['Купе или седан', 'Кроссовер', 'Внедорожник или минивэн'];
const factors = [1, 1.15, 1.3];
function total(ids, type) {
  return Math.round(ids.reduce((sum,id) => sum + services[id].price, 0) * factors[type]);
}
function calculator(ids = [0], type = 0) {
  show(`<div class="panel">
    <h2 id="modal-heading">Расчёт стоимости</h2>
    <label class="field" for="model">Класс автомобиля</label>
    <select id="model">${classes.map((name,i) => `<option value="${i}">${name}</option>`).join('')}</select>
    <div class="field">Выберите услуги</div>
    ${services.map((item, i) => `<label class="check">
      <input type="checkbox" value="${i}" ${ids.includes(i) ? 'checked' : ''}>${item.name}<small></small>
    </label>`).join('')}
    <div class="summary">Ориентировочно <strong aria-live="polite"></strong></div>
    <button class="primary">Перейти к записи ${icon('up')}</button>
  </div>`);
  $('#model').value = type;
  function refresh() {
    type = Number($('#model').value);
    ids = $$('.check input:checked').map(input => Number(input.value));
    $$('.check small').forEach((el,i) => { el.textContent = money(total([i], type)); });
    $('.summary strong').textContent = money(total(ids,type));
    $('.panel .primary').disabled = !ids.length;
  }
  refresh();
  $('.panel').onchange = refresh;
  $('.panel .primary').onclick = () => booking(ids,type);
}

function booking(ids = [], type = 0) {
  const chosen = ids.length > 0;
  const summary = chosen ? classes[type] + ' · ' + ids.map(id => services[id].name.toLowerCase()).join(', ') + ' · от ' + money(total(ids,type)) : 'Осмотр автомобиля и консультация мастера';
  show(`<form class="panel">
    <h2 id="modal-heading">Запись в студию</h2>
    <p>${summary}</p>
    <button type="button" class="link">${chosen ? 'Изменить расчёт' : 'Выбрать услуги'} ${icon('up')}</button>
    <label class="field" for="date">Желаемая дата</label>
    <input id="date" type="date" required>
    <label class="field" for="slot">Время по Москве</label>
    <select id="slot">${['10:00','12:00','14:00','16:00','18:00','20:00'].map(time => `<option>${time}</option>`).join('')}</select>
    <p class="note">Демоверсия. Данные не отправляются, время в студии не бронируется.</p>
    <button type="submit" class="primary">Подтвердить выбор ${icon('up')}</button>
  </form>`);
  const date = $('#date');
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  date.min = date.value = [tomorrow.getFullYear(),two(tomorrow.getMonth()+1),two(tomorrow.getDate())].join('-');
  $('.panel .link').onclick = () => calculator(ids, type);
  $('.panel').onsubmit = event => {
    event.preventDefault();
    const day = date.valueAsDate.toLocaleDateString('ru-RU', {day:'numeric', month:'long',year:'numeric', timeZone:'UTC'});
    show(`<div class="panel"><h2 id="modal-heading">Вы выбрали</h2>
      <h3>${day} в ${$('#slot').value}</h3>
      <p>${summary}</p>
      <p class="note">Это демонстрация записи. Бронирование не создано.</p>
      <button class="primary">Готово ${icon('up')}</button></div>`);
    $('.panel .primary').onclick = () => modal.close();
  };
}

const stages = [
  ['studio','Осмотр','Изучаем состояние кузова под линейным светом. Отмечаем повреждения и согласуем план работ.'],
  ['polish','Полировка','После глубокой мойки устраняем мелкие царапины. Проверяем каждый участок кузова под разными углами.'],
  ['film','Оклейка','Защищаем зоны риска прозрачной плёнкой. Выгоняем влагу и аккуратно заводим края.'],
  ['ceramic','Керамика','На открытые участки кузова наносим керамический состав. Оставляем автомобиль в боксе до закрепления покрытия.'],
  ['interior','Уход за салоном','Чистим кожу и текстиль. Мягкой кистью проходим каждый шов и труднодоступные места.'],
  ['porsche','Выдача','Вместе с владельцем осматриваем автомобиль и рассказываем, как ухаживать за покрытием.']
];
function story() {
  let index = 0;
  show(`<div class="story">
    <div class="frame"></div>
    <div class="story-controls">
      <button class="circle toggle" aria-label="Пауза">${icon('pause')}</button>
      <div class="timeline"></div>
      <button class="circle prev" aria-label="Назад">${icon('arrow')}</button>
      <button class="circle next" aria-label="Далее">${icon('arrow')}</button>
    </div></div>`,true);
  function frame(n) {
    index = (n + stages.length) % stages.length;
    const [image, name, text] = stages[index];
    $('.frame').innerHTML = `<img alt="" style="object-position:${image === 'porsche' ? 'right' : 'center'}" src="assets/${image}.webp">
      <div class="caption"><h2 id="modal-heading">${name}</h2><p>${text}</p></div>`;
    $('.timeline').innerHTML = stages.map((step,i) => `<button aria-label="${step[1]}" class="${i === index ? 'current' : i > index ? 'future' : ''}"><i></i></button>`).join('');
    $$('.timeline button').forEach((button,i) => { button.onclick = () => frame(i); });
    $('.current i').onanimationend = () => {
      if (index === stages.length - 1) modal.close();
      else frame(index + 1);
    };
  }
  $('.toggle').onclick = () => {
    const paused = $('.story').classList.toggle('paused');
    $('.toggle').innerHTML = icon(paused ? 'play' : 'pause');
    $('.toggle').setAttribute('aria-label', paused ? 'Продолжить' : 'Пауза');
  };
  $('.story .prev').onclick = () => frame(index - 1);
  $('.story .next').onclick = () => frame(index + 1);
  frame(0);
  if (reduced.matches) $('.toggle').click();
}
$$('[data-story]').forEach(button => { button.onclick = story; });
$$('[data-book]').forEach(button => { button.onclick = () => booking(); });
$$('[data-calc]').forEach(button => { button.onclick = () => calculator(); });

const hero = $('.hero');
const stage = $('.stage');
hero.addEventListener('pointermove', event => {
  if (reduced.matches || event.pointerType !== 'mouse' || innerWidth <= 1020) return;
  const x = event.clientX / hero.clientWidth;
  const y = (event.clientY + scrollY) / hero.clientHeight;
  stage.style.setProperty('--shift-x', (x - .5) * 16 + 'px');
  stage.style.setProperty('--shift-y', (y - .5) * 11 + 'px');
  stage.style.setProperty('--light-x', x * 100 + '%');
  stage.style.setProperty('--light-y', y * 100 + '%');
});
hero.addEventListener('pointerleave', () => {
  stage.style.removeProperty('--shift-x');
  stage.style.removeProperty('--shift-y');
});
