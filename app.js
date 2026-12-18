const tokyoDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Tokyo' });
const weekday = new Intl.DateTimeFormat('ja-JP', { timeZone: 'UTC', weekday: 'short' });
const tokyoTimestamp = new Intl.DateTimeFormat('ja-JP', {
  timeZone: 'Asia/Tokyo', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});

const $ = selector => document.querySelector(selector);
const all = selector => document.querySelectorAll(selector);
const list = value => Array.isArray(value) ? value : [];
const textValue = value => typeof value === 'string' ? value.trim() : '';

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const use = document.createElementNS(svg.namespaceURI, 'use');
  svg.setAttribute('class', 'icon');
  svg.setAttribute('aria-hidden', 'true');
  use.setAttribute('href', '#i-' + name);
  svg.append(use);
  return svg;
}

function button(className, label, action) {
  const node = element('button', className, label);
  node.type = 'button';
  node.addEventListener('click', action);
  return node;
}

function parseDate(value) {
  if (!textValue(value)) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function publishedLink(value) {
  if (!textValue(value)) return null;
  try {
    const link = new URL(value);
    if (link.protocol === 'https:' && !link.username && !link.password) return link.href;
  } catch {
    return null;
  }
  return null;
}

function setExternal(node, href) {
  node.href = href;
  node.target = '_blank';
  node.rel = 'noopener noreferrer';
  node.hidden = false;
  return node;
}

function externalLink(href, label, className = 'external') {
  return setExternal(element('a', className, label), href);
}

function photo(file, className, priority = false) {
  const frame = element('span', 'photo ' + className);
  const path = textValue(file).replace(/^(\.\/)?assets\//, '');
  const src = /^[\w.-]+\.(webp|jpe?g|png|avif)$/i.test(path) ? './assets/' + path : publishedLink(file);
  if (src) {
    const image = element('img');
    image.alt = '';
    image.loading = priority ? 'eager' : 'lazy';
    if (priority) image.fetchPriority = 'high';
    image.addEventListener('error', () => image.remove());
    image.src = src;
    frame.append(image);
  }
  return frame;
}

function empty(message) {
  return element('p', 'empty-message', message);
}

function weekFrom(today) {
  return Array.from({ length: 7 }, (_, offset) => {
    const date = new Date(today + 'T00:00:00Z');
    date.setUTCDate(date.getUTCDate() + offset);
    return {
      key: date.toISOString().slice(0, 10),
      label: `${date.getUTCMonth() + 1}/${date.getUTCDate()}`,
      day: weekday.format(date),
    };
  });
}

const now = new Date();
const dates = weekFrom(tokyoDate.format(now));
const config = window.zeroContent ?? {};
// 店舗データの登録が始まったら架空の掲載例はすべて取り下げる。
const hasData = [config.store, config.links, config.widgets].some(group => Object.values(group ?? {}).some(Boolean))
  || [config.cast, config.schedule?.days, config.diary?.entries, config.prices,
    config.fees, config.ranking].some(items => list(items).length);
const preview = config.preview === true && !hasData;
const content = preview ? sampleContent(dates, now) : config;
const cast = list(content.cast).filter(person => textValue(person?.name));
const byName = new Map(cast.map(person => [person.name, person]));
const links = content.links ?? {};
const store = content.store ?? {};
const phone = textValue(store.phone);
const dialNumber = phone.replace(/[()\s-]/g, '');
const tel = /^\+?[0-9]{9,13}$/.test(dialNumber) ? 'tel:' + dialNumber : '';
const guideOnly = !tel;
const widgetOrigin = 'https://blogparts.cityheaven.net';
const scheduleWidget = cityHeavenFrame(content.widgets?.schedule, 'シティヘブンネット ZEROの出勤情報', 320, 148);
const diaryWidget = cityHeavenFrame(content.widgets?.diary, 'シティヘブンネット ZEROの写メ日記', '100%', 180);
const weekUrl = scheduleWidget && publishedLink(links.schedule);
const checkedAt = parseDate(content.schedule?.checkedAt);
const posts = list(content.diary?.entries)
  .filter(entry => textValue(entry?.name) && textValue(entry.title) && parseDate(entry.datetime))
  .sort((a, b) => Date.parse(b.datetime) - Date.parse(a.datetime));

function cityHeavenFrame(src, title, width, height) {
  const href = publishedLink(src);
  if (!href?.startsWith(widgetOrigin + '/widget/?')) return null;
  const frame = element('iframe', 'heaven-widget');
  frame.title = title;
  frame.width = width;
  frame.height = height;
  frame.src = href;
  return frame;
}

function showDiaryWidget() {
  diaryWidget.id = 'preview';
  diaryWidget.setAttribute('scrolling', 'no');
  // 出勤情報と写メ日記は同じ配信元。日記のフレームから届いた高さだけを使う。
  window.addEventListener('message', event => {
    if (event.origin !== widgetOrigin || event.source !== diaryWidget.contentWindow) return;
    const height = event.data;
    if (Number.isInteger(height) && height > 0 && height <= 5000) {
      diaryWidget.height = height;
      diaryWidget.dataset.sized = 'true';
    }
  });
  $('#diary-grid').replaceWith(diaryWidget);

  // 横表示で付いたスライド幅が残るため、2列表示に戻る時だけ日記を再読込する。
  let narrow = diaryWidget.clientWidth <= 500;
  let reload;
  new ResizeObserver(() => {
    const next = diaryWidget.clientWidth <= 500;
    if (next === narrow) return;
    narrow = next;
    clearTimeout(reload);
    if (narrow) {
      reload = setTimeout(() => {
        delete diaryWidget.dataset.sized;
        diaryWidget.src = diaryWidget.src;
      }, 120);
    }
  }).observe(diaryWidget);
}

function showScheduleWidget() {
  $('#schedule-dates').hidden = true;
  $('#schedule .section-end').hidden = true;
  const week = $('#schedule [data-open="week"]');
  if (weekUrl) week.replaceWith(externalLink(weekUrl, '週間出勤表 ↗'));
  else week.hidden = true;
  $('#schedule-results').replaceWith(scheduleWidget);
}

function shiftsOn(date) {
  if (!checkedAt || tokyoDate.format(checkedAt) !== tokyoDate.format(new Date())) return [];
  const day = list(content.schedule?.days).find(entry => entry?.date === date.key);
  return list(day?.shifts).filter(shift => textValue(shift?.name) && textValue(shift.time));
}

function personFor(shift) {
  const person = byName.get(shift.name) ?? { name: shift.name };
  return { ...person, href: publishedLink(shift.href) || person.href };
}

function callLink() {
  const link = element('a', 'contact-button', phone);
  link.prepend(icon('phone'));
  link.href = tel;
  return link;
}

function renderStore() {
  for (const note of all('.preview')) note.hidden = !preview;
  $('.widget-notice').hidden = !(diaryWidget || scheduleWidget);
  if (!cast.length) {
    for (const control of all('[data-open="favorites"]')) control.hidden = true;
    $('.mobile-actions a[href="#diary"]').hidden = false;
    const castUrl = publishedLink(links.cast);
    if (castUrl) {
      for (const control of all('[data-open="cast"]')) {
        const link = externalLink(castUrl, '', control.className);
        link.append(...control.childNodes);
        control.replaceWith(link);
      }
    }
  }
  if (guideOnly) {
    for (const control of all('[data-open="contact"]')) {
      control.querySelector('span').textContent = 'ご利用案内';
      control.querySelector('use').setAttribute('href', '#i-info');
    }
  }
  for (const field of all('[data-store-value]')) {
    const value = textValue(store[field.dataset.storeValue]);
    if (value) {
      field.textContent = value;
      field.parentElement.hidden = false;
    }
  }
  for (const link of all('[data-external-link]')) {
    const href = publishedLink(links[link.dataset.externalLink]);
    if (href) setExternal(link, href);
  }
  if (tel) $('.inquiries').replaceChildren(callLink());
  const prices = list(content.prices).filter(item => item?.label && item.price);
  const fees = list(content.fees).filter(item => item?.label && item.price);
  const container = $('#price-list');
  for (const [items, group] of [[prices, 'rates'], [fees, 'fees']]) {
    if (!items.length) continue;
    const rows = element('dl', group);
    for (const item of items) {
      const row = element('div');
      row.append(element('dt', '', item.label), element('dd', '', item.price));
      rows.append(row);
    }
    container.append(rows);
  }
  if (preview) container.append(element('p', 'section-note', '料金は掲載例です。'));
  if (!container.childElementCount) {
    if (publishedLink(links.pricing)) {
      $('#price').classList.add('linked-price');
      $('[data-external-link="pricing"]').textContent = '料金表を見る ↗';
    } else {
      container.append(empty('料金表は準備中です。'));
    }
  }
}

const dialog = $('#panel');
const panelBody = $('.panel-body');
const goBack = $('.go-back');
const stack = [];

function showPanel(title, type, build) {
  if (dialog.open) stack[stack.length - 1].scroll = panelBody.scrollTop;
  stack.push({ title, type, build, scroll: 0 });
  drawPanel();
}

function drawPanel() {
  const current = stack[stack.length - 1];
  dialog.className = current.type;
  $('#panel-title').textContent = current.title;
  goBack.hidden = stack.length === 1;
  panelBody.replaceChildren();
  current.build(panelBody);
  if (!dialog.open) dialog.showModal();
  panelBody.scrollTop = current.scroll;
  $('.close').focus({ preventScroll: true });
}

goBack.addEventListener('click', () => {
  stack.pop();
  drawPanel();
});
$('.close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener('close', () => {
  stack.length = 0;
  panelBody.replaceChildren();
});

const storageKey = preview ? 'zero.preview.favorites' : 'zero.favorites';
function loadFavorites() {
  try {
    return new Set(list(JSON.parse(localStorage.getItem(storageKey))));
  } catch {
    return new Set();
  }
}
const favorites = loadFavorites();

function favoriteButton(name) {
  const node = button('save', '', event => {
    event.stopPropagation();
    if (favorites.has(name)) favorites.delete(name);
    else favorites.add(name);
    try {
      localStorage.setItem(storageKey, JSON.stringify([...favorites]));
    } catch {
      // 保存できないブラウザではこのページを開いている間だけ保持する。
    }
    for (const control of all('[data-favorite]')) {
      if (control.dataset.favorite === name) control.setAttribute('aria-pressed', String(favorites.has(name)));
    }
    if (dialog.classList.contains('favorites') && dialog.open) drawPanel();
  });
  node.dataset.favorite = name;
  node.setAttribute('aria-label', name + 'のお気に入り');
  node.setAttribute('aria-pressed', String(favorites.has(name)));
  node.append(icon('heart'));
  return node;
}

function personName(person) {
  const title = element('span', 'person-name', person.name);
  if (person.age) title.append(element('small', '', person.age + '歳'));
  return title;
}

function personCard(person, shift) {
  const card = element('article', 'person-card');
  const link = button('person-link', '', () => openProfile(person));
  const portrait = photo(person.photo, 'portrait');
  if (person.isNew) portrait.append(element('span', 'new-tag', '新人'));
  if (shift?.status) {
    const state = element('span', 'status', shift.status);
    if (shift.status === '受付終了') state.classList.add('closed');
    if (shift.status === 'すぐにご案内可能') state.classList.add('available');
    portrait.append(state);
  }
  link.append(portrait, personName(person));
  if (shift) {
    const time = element('span', 'shift-time', shift.time);
    time.prepend(icon('clock'));
    link.append(time);
  } else if (person.height) {
    link.append(element('span', 'height', '身長 ' + person.height + 'cm'));
  }
  card.append(link);
  if (byName.has(person.name)) card.append(favoriteButton(person.name));
  return card;
}

function openCast(onlyFavorites = false) {
  const title = onlyFavorites ? 'お気に入り' : '在籍女性';
  showPanel(title, onlyFavorites ? 'favorites' : 'cast', body => {
    const people = onlyFavorites ? cast.filter(person => favorites.has(person.name)) : cast;
    const grid = element('div', 'cards');
    for (const person of people) grid.append(personCard(person));
    if (people.length) body.append(grid);
    else body.append(empty(onlyFavorites ? '写真のハートを押すと、ここに保存されます。' : '在籍情報は準備中です。'));
    const href = publishedLink(links.cast);
    if (!onlyFavorites && href) body.append(externalLink(href, 'シティヘブンの在籍一覧 ↗'));
  });
}

function openProfile(person) {
  showPanel('プロフィール', 'profile', body => {
    const head = element('div', 'profile-main');
    const portrait = photo(person.photo, 'portrait', true);
    if (byName.has(person.name)) portrait.append(favoriteButton(person.name));
    const bio = element('div', 'bio');
    bio.append(personName(person));
    if (person.height) bio.append(element('p', 'height', '身長 ' + person.height + 'cm'));
    if (person.message) bio.append(element('p', 'message', person.message));
    const href = publishedLink(person.href);
    if (href) bio.append(externalLink(href, 'プロフィール詳細 ↗'));
    head.append(portrait, bio);
    const schedule = element('dl', 'person-week');
    for (const date of dates) {
      const day = element('div');
      const shift = shiftsOn(date).find(item => item.name === person.name);
      day.append(element('dt', '', dayText(date)), element('dd', '', shift?.time || '—'));
      schedule.append(day);
    }
    body.append(head);
    if (weekUrl) body.append(externalLink(weekUrl, '週間出勤表を見る ↗'));
    else body.append(element('h3', '', '週間出勤予定'), schedule);
    const latest = posts.find(entry => entry.name === person.name);
    if (latest) {
      const diary = button('post-link', '写メ日記　' + latest.title, () => openPost(latest));
      diary.append(icon('next'));
      body.append(diary);
    }
    body.append(contactButton());
  });
}

function contactButton() {
  const node = button('contact-button', guideOnly ? 'ご利用案内' : 'ご予約・お問い合わせ', openContact);
  node.prepend(icon(guideOnly ? 'info' : 'phone'));
  return node;
}

function openContact() {
  showPanel(guideOnly ? 'ご利用案内' : 'ご予約・お問い合わせ', 'contact', body => {
    body.append(element('h3', '', 'デリバリーヘルス ZERO'));
    if (store.hours) body.append(element('p', '', '営業時間　' + store.hours));
    if (store.area) body.append(element('p', '', '対応エリア　' + store.area));
    if (tel) {
      body.append(element('p', 'message', 'ご希望の日時、女性のお名前、コース、ご利用場所をお電話でお伝えください。'), callLink());
    } else {
      body.append(empty(preview ? 'こちらは掲載例です。現在、ご予約は受け付けておりません。' : 'このページではご予約を受け付けておりません。'));
    }
    body.append(weekUrl ? externalLink(weekUrl, '週間出勤表を見る ↗', 'outline-link') : button('outline-link', '週間出勤表を見る', openWeek));
    if ($('#price').classList.contains('linked-price')) {
      body.append(externalLink(links.pricing, '料金・システムを見る ↗', 'outline-link'));
      return;
    }
    const price = element('a', 'outline-link', '料金・システムを見る');
    price.href = '#price';
    price.addEventListener('click', () => dialog.close());
    body.append(price);
  });
}

function dayText(date) {
  return `${date.label}（${date.day}）`;
}

function openWeek() {
  showPanel('週間出勤表', 'week', body => {
    for (const date of dates) {
      const day = element('section');
      day.append(element('h3', '', dayText(date)));
      const shifts = shiftsOn(date);
      if (!shifts.length) day.append(empty('掲載中の出勤予定はありません。'));
      for (const shift of shifts) {
        const row = button('week-row', shift.name, () => openProfile(personFor(shift)));
        row.append(element('span', '', shift.time), icon('next'));
        day.append(row);
      }
      body.append(day);
    }
  });
}

function selectDay(index) {
  const date = dates[index];
  $('#schedule-title').textContent = index === 0 ? '本日の出勤' : date.label + 'の出勤';
  const results = $('#schedule-results');
  const shifts = shiftsOn(date);
  $('#shift-count').textContent = shifts.length ? shifts.length + '名' : '';
  for (const control of all('.date-button')) {
    control.setAttribute('aria-pressed', String(control.dataset.date === date.key));
  }
  results.replaceChildren(...shifts.map(shift => personCard(personFor(shift), shift)));
  if (!shifts.length) {
    const message = publishedLink(links.schedule) ? '最新の予定はシティヘブンの出勤表をご覧ください。' : 'この日の出勤予定はまだ掲載されていません。';
    results.append(empty(message));
  }
  $('#schedule-note').textContent = !preview && checkedAt && shifts.length ? tokyoTimestamp.format(checkedAt) + ' 確認' : '';
}

function renderSchedule() {
  if (scheduleWidget) return showScheduleWidget();
  const bar = $('#schedule-dates');
  dates.forEach((date, index) => {
    const tab = button('date-button', '', () => selectDay(index));
    tab.dataset.date = date.key;
    tab.dataset.day = date.day;
    tab.setAttribute('aria-label', dayText(date) + (index === 0 ? ' 本日' : ''));
    tab.setAttribute('aria-controls', 'schedule-results');
    if (index === 0) tab.append(element('span', 'today', '本日'));
    tab.append(element('span', 'date', date.label), element('span', 'day', date.day));
    bar.append(tab);
  });
  selectDay(0);
}

function renderRanking() {
  const ranked = list(content.ranking).map(name => byName.get(name)).filter(Boolean);
  $('#ranking').hidden = !ranked.length;
  $('.site-nav a[href="#ranking"]').hidden = !ranked.length;
  ranked.forEach((person, index) => {
    const link = button('rank', '', () => openProfile(person));
    const place = element('span', 'place', (index + 1) + '位');
    place.prepend(icon('crown'));
    const copy = element('span', 'rank-copy');
    copy.append(place, personName(person));
    link.append(photo(person.photo, 'rank-photo'), copy, icon('next'));
    $('#rank-grid').append(link);
  });
}

function openPost(entry) {
  showPanel('写メ日記', 'post', body => {
    body.append(element('h3', '', entry.title),
      element('p', 'meta', entry.name + '　' + tokyoTimestamp.format(parseDate(entry.datetime))));
    if (entry.photo) body.append(photo(entry.photo, 'post-photo', true));
    if (entry.body) body.append(element('p', 'message', entry.body));
    const href = publishedLink(entry.href);
    if (href) body.append(externalLink(href, '投稿を開く ↗'));
  });
}

function renderDiary() {
  if (diaryWidget) return showDiaryWidget();
  const grid = $('#diary-grid');
  const checked = parseDate(content.diary?.checkedAt);
  if (checked && !preview) $('#diary-note').textContent = tokyoTimestamp.format(checked) + ' 確認';
  if (!posts.length) grid.append(empty(publishedLink(links.diary) ? '最新の投稿は日記一覧をご覧ください。' : '写メ日記は準備中です。'));
  for (const entry of posts) {
    const href = publishedLink(entry.href);
    const link = href ? externalLink(href, '', 'diary-card') : button('diary-card', '', () => openPost(entry));
    const published = parseDate(entry.datetime);
    const date = element('time', 'meta', tokyoTimestamp.format(published));
    date.dateTime = published.toISOString();
    const copy = element('span', 'diary-copy');
    copy.append(date, element('strong', '', entry.title), element('span', 'author', entry.name));
    link.append(photo(entry.photo || byName.get(entry.name)?.photo, 'diary-thumb'), copy, icon('next'));
    grid.append(link);
  }
}

function openMenu() {
  showPanel('メニュー', 'menu', body => {
    const nav = $('#main-nav').cloneNode(true);
    nav.removeAttribute('id');
    for (const link of nav.querySelectorAll('a')) link.addEventListener('click', () => dialog.close());
    body.append(nav);
  });
}

const panels = { cast: () => openCast(), contact: openContact, favorites: () => openCast(true), week: openWeek, menu: openMenu };
document.addEventListener('click', event => {
  const control = event.target.closest('[data-open]');
  if (control) panels[control.dataset.open]();
});

renderStore();
renderRanking();
if (diaryWidget && scheduleWidget && $('#ranking').hidden) $('.updates').classList.add('with-widgets');
renderSchedule();
renderDiary();

function checkDate() {
  if (tokyoDate.format(new Date()) !== dates[0].key) location.reload();
}
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) checkDate();
});
setInterval(checkDate, 60000);
