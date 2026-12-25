// كل صفحات الموقع: قايمة المقارنة، الاختيار والبحث، صور الهيرو والمعرض، وفلاتر المنتجات
import { norm, rank, search, num, facts, rivals, FUEL } from './lib.js';
import { ui, esc, dist, spot } from './ui.js';
const R = document.documentElement.dataset.root, u = ui(R), body = document.body;
const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)];
let data; const catalog = async () => data ??= (await import('./catalog.js')).default;

// ---------- قايمة المقارنة: محفوظة على جهاز العميل، 3 بالكتير ----------
export const MAX = 3;
let list = []; try { list = JSON.parse(localStorage.cmp ?? '[]').slice(0, MAX); } catch { }
export const getList = () => list;
export const setList = ids => { list = ids.slice(0, MAX); try { localStorage.cmp = JSON.stringify(list); } catch { } return sync(); };
const bench = $('[data-bench]'); // جزء المقارنة في الرئيسية
const sync = async () => {
  $$('[data-count]').forEach(b => { b.textContent = list.length; b.hidden = !list.length; });
  $$('[data-cmp]').forEach(b => { const on = list.includes(b.dataset.cmp); b.setAttribute('aria-pressed', on); $('span', b).textContent = on ? 'اتضاف' : 'قارن'; $('use', b).setAttribute('href', `${R}icons.svg?3#i-${on ? 'check' : 'compare'}`); });
  if (body.matches('.compare,.model')) return; // الصفحتين دول ليهم زرار المقارنة بتاعهم
  const all = list.length ? await catalog() : [], items = list.map(id => all.find(s => s.id === id)).filter(Boolean);
  if (items.length < list.length) return setList(items.map(s => s.id)); // موديل اتشال من المعرض
  if (bench) { $('ul', bench).innerHTML = [0, 1, 2].map(i => u.slot(items[i], i)).join(''); const b = $('[data-start]', bench); b.textContent = ['ابدأ المقارنة', 'اختار التاني', 'قارن الاتنين', 'قارن التلاتة'][items.length]; b.href = `${R}compare/${items.length ? `?s=${list}` : ''}`; }
  if (!items.length) return $('.tray')?.remove();
  const tray = $('.tray') ?? body.appendChild(Object.assign(document.createElement('div'), { className: 'tray', role: 'region', ariaLabel: 'قايمة المقارنة' }));
  tray.innerHTML = `<ul>${items.map(s => `<li><img src="${R}photos/r/${s.img}.webp" alt="${s.ar}"><button type="button" data-drop="${s.id}" aria-label="شيل ${s.ar} من المقارنة">${u.icon('close')}</button></li>`).join('')}${items.length < 2 ? '<li class="free"></li>' : ''}</ul><p role="status">${items.length < 2 ? 'اختار واحد كمان عشان تقارن' : ''}</p>${items.length > 1 ? `<a class="btn" href="${R}compare/?s=${list}">قارن الـ${items.length}</a>` : ''}`;
};
export const toast = text => { $('.toast')?.remove(); const t = Object.assign(document.createElement('div'), { className: 'toast', role: 'status', textContent: text }); body.append(t); setTimeout(() => t.remove(), 3600); };

// ---------- اختيار سكوتر للمقارنة ----------
export const choose = async ({ title, first = [], skip = [] } = {}) => {
  const all = (await catalog()).filter(s => !skip.includes(s.id)), top = first.map(id => all.find(s => s.id === id)).filter(Boolean), order = [...new Set([...top, ...all])];
  const d = Object.assign(document.createElement('dialog'), { className: 'picker' }); d.setAttribute('aria-label', title);
  d.innerHTML = `<header><div><h2>${title}</h2><button class="x" type="button" aria-label="اقفل">${u.icon('close')}</button></div><input type="search" placeholder="اكتب الاسم أو الماركة، مثلًا: فيسبا" aria-label="دوّر بالاسم أو الماركة" autocomplete="off" enterkeyhint="search"></header><ul></ul>`;
  const input = $('input', d), ul = $('ul', d);
  const draw = () => { const q = norm(input.value), hit = q ? search(all, q) : order; ul.innerHTML = hit.map(s => { const inner = `<img src="${R}photos/r/${s.img}.webp" alt="" width="84" height="60" loading="lazy"><span>${s.ar}<small>${FUEL[s.fuel]}${facts(s, 1).map(f => ` · ${f[2]}`).join('')}</small></span><em>${s.price ? num(s.price) : 'اسأل'}</em>`; return `<li><button type="button" data-id="${s.id}">${inner}</button></li>`; }).join('') || `<li class="none">مفيش سكوتر بالاسم ده. جرّب الماركة، مثلًا «شاومي».</li>`; ul.scrollTop = 0; };
  draw(); input.addEventListener('input', draw); body.append(d); d.showModal(); $('.x', d).focus({ focusVisible: false });
  return new Promise(done => { let got = null; d.addEventListener('click', e => { const b = e.target.closest('[data-id]'); if (b) { got = b.dataset.id; d.close(); } else if (e.target === d || e.target.closest('.x')) d.close(); }); d.addEventListener('close', () => { d.remove(); done(got); }); });
};

// ---------- الضغطات ----------
document.addEventListener('click', async e => {
  const t = q => e.target.closest(q); let b;
  if ((b = t('[data-demo]'))) { e.preventDefault(); toast(b.dataset.demo); }
  else if ((b = t('[data-cmp]'))) { b.dataset.fresh = ''; const id = b.dataset.cmp; if (list.includes(id)) setList(list.filter(x => x !== id)); else if (list.length === MAX) toast('المقارنة لحد 3 سكوترات. شيل واحد الأول.'); else setList([...list, id]); }
  else if ((b = t('[data-drop]'))) { const here = b.closest('[data-bench]'); await setList(list.filter(x => x !== b.dataset.drop)); if (here) $('[data-slot]', here).focus({ preventScroll: true }); }
  else if ((b = t('[data-slot],[data-start]')) && !(b.matches('a') && list.length > 1)) { // جزء المقارنة: خانة بتختار سكوتر، والزرار بيكمّل لحد اتنين
    e.preventDefault(); const all = await catalog(), { PAIRS } = await import('./catalog.js');
    do {
      const last = all.find(s => s.id === list.at(-1)), got = await choose({ title: `اختار السكوتر ${['الأول', 'التاني', 'التالت'][list.length]}`, skip: list, first: last ? rivals(last, all, PAIRS).slice(0, 5).map(s => s.id) : bench.dataset.first.split(',') });
      if (!got) break; await setList([...list, got]);
    } while (b.matches('a') && list.length < 2);
    ($('[data-slot]', bench) && list.length < 2 ? $('[data-slot]', bench) : $('[data-start]', bench)).focus({ preventScroll: true, focusVisible: false });
  } else if ((b = t('[data-versus]'))) { // من صفحة السكوتر: اختار التاني وروح للمقارنة على طول
    const id = b.dataset.versus, all = await catalog(), { PAIRS } = await import('./catalog.js'), me = all.find(s => s.id === id);
    const other = await choose({ title: `قارن ${me.ar} بـ`, skip: [id], first: [...list, ...rivals(me, all, PAIRS).slice(0, 5).map(s => s.id)] });
    if (other) location.href = `${R}compare/?s=${id},${other}`;
  } else if ((b = t('[data-duel] [data-pick]'))) { // تغيير سكوتر في كارت المقارنة
    const duel = b.closest('[data-duel]'), ids = duel.dataset.duel.split(','), i = +b.dataset.pick, got = await choose({ title: 'اختار سكوتر للمقارنة', skip: ids });
    if (!got) return; ids[i] = got; duel.dataset.duel = ids; const all = await catalog();
    $('[data-vs]', duel).innerHTML = u.versus(...ids.map(id => all.find(s => s.id === id))); $('[data-full]', duel).href = `${R}compare/?s=${ids}`; $(`[data-pick="${i}"]`, duel).focus({ preventScroll: true });
  }
});

// ---------- السحب بالصباع: يمين +1 وشمال -1 ----------
const swipe = (el, fn) => { let x, y; el.addEventListener('touchstart', e => { x = e.touches[0].clientX; y = e.touches[0].clientY; }, { passive: true }); el.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - x, dy = e.changedTouches[0].clientY - y; if (Math.abs(dx) > 36 && Math.abs(dx) > 1.5 * Math.abs(dy)) fn(Math.sign(dx)); }, { passive: true }); };
const menu = $('#menu'); swipe(menu, dir => dir > 0 && menu.hidePopover());
if (bench) new IntersectionObserver(([e]) => body.classList.toggle('at-bench', e.isIntersecting), { threshold: .6 }).observe(bench); // الشريط اللي تحت مالوش لازمة وجزء المقارنة قدام العميل

// ---------- الهيرو: صف السكوترات، اللي في النص هو المختار ----------
const line = $('[data-line]');
if (line) {
  const bikes = $$('.lineup li', line), signs = $$('.sign', line), n = bikes.length; let now = 0;
  const go = to => {
    const was = now; now = (to + n) % n;
    bikes.forEach((b, i) => { const d = dist(i, now, n), round = Math.abs(d - dist(i, was, n)) > n / 2; b.style.cssText = spot(d) + (round ? ';transition:none' : ''); if (round) b.animate({ opacity: [0, 1] }, { duration: 500 }); }); // اللي بيلف من طرف للتاني بيظهر في مكانه من غير ما يعدّي قدام الباقي
    signs.forEach((s, i) => s.inert = i !== now); line.dataset.on = signs[now].dataset.fuel;
  };
  line.addEventListener('click', e => { const b = e.target.closest('[data-go]'), i = bikes.indexOf(e.target.closest('.lineup li')); if (b) go(now + +b.dataset.go); else if (i >= 0 && i !== now) { e.preventDefault(); go(i); } });
  swipe(line, dir => go(now + dir));
}

// ---------- صور السكوتر في صفحته: بتتسحب بالإيد ----------
// الضل يستنى صورته، عشان ميظهرش لوحده على النت البطيء
for (const i of $$('.bike img')) if (!i.naturalWidth) i.parentElement.classList.add('wait');
document.addEventListener('load', e => { const b = e.target.parentElement; if (b?.matches('.wait')) e.target.decode().catch(() => { }).then(() => b.classList.remove('wait')); }, true);

for (const box of $$('[data-slider]')) {
  const track = $('.track', box), slides = [...track.children], near = box.closest('.product') ?? box, dots = $$('.thumbs [data-to]', near), swatches = $$('[data-swatch]', near); let now = 0;
  const go = i => track.scrollTo({ left: slides[(i + slides.length) % slides.length].offsetLeft - slides[0].offsetLeft });
  const mark = (els, on) => els.forEach(b => on(b) ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
  near.addEventListener('click', e => { const a = e.target.closest('[data-to]'), s = e.target.closest('[data-step]'); if (a) go(+a.dataset.to); else if (s) go(now + +s.dataset.step); });
  track.addEventListener('keydown', e => { const k = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (k) { e.preventDefault(); go(now + k); } });
  track.addEventListener('scroll', () => { const i = Math.round(Math.abs(track.scrollLeft) / track.clientWidth); if (i === now || !slides[i]) return; now = i; mark(dots, b => +b.dataset.to === i); mark(swatches, b => b.dataset.swatch === slides[i].dataset.color); const d = dots[i]; if (d) d.parentElement.scrollTo({ left: d.offsetLeft - d.parentElement.offsetLeft - (d.parentElement.clientWidth - d.offsetWidth) / 2, behavior: 'smooth' }); }, { passive: true });
}

// ---------- الليلي والنهاري: أول زيارة على وضع الجهاز، وبعدها على اختيار العميل ----------
const modes = $$('[data-mode]'), marked = () => modes.forEach(b => b.setAttribute('aria-checked', document.documentElement.dataset.theme === 'dark')); marked();
for (const b of modes) b.addEventListener('click', () => {
  const root = document.documentElement, dark = root.dataset.theme !== 'dark'; if (dark) root.dataset.theme = 'dark'; else delete root.dataset.theme; marked();
  try { localStorage.setItem('scooter-theme', dark ? 'dark' : 'light'); } catch { }
});

// ---------- عدسة التكبير: الماوس على الصورة، أو الصباع ثابت عليها لحظة (السحب السريع بيقلّب الصور عادي) ----------
for (const track of $$('.gallery .track')) {
  const ZOOM = 2.2, lens = Object.assign(document.createElement('div'), { className: 'lens' }); lens.setAttribute('aria-hidden', 'true'); track.closest('.gallery').append(lens);
  let of, hold, on = false, start;
  const hide = () => { clearTimeout(hold); on = false; lens.classList.remove('on'); track.classList.remove('zooming'); };
  const show = (x, y, finger) => {
    const inside = r => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom, bike = $$('.bike', track).find(b => inside(b.getBoundingClientRect())); if (!bike) return finger || hide();
    if (of !== bike) { of = bike; lens.replaceChildren(bike.cloneNode(true)); }
    const r = bike.getBoundingClientRect(), d = lens.clientWidth / 2, big = lens.firstChild.style;
    big.width = `${r.width * ZOOM}px`; big.transform = `translate(${d - (x - r.left) * ZOOM}px,${d - (y - r.top) * ZOOM}px)`;
    lens.style.transform = `translate(${x - d}px,${finger ? Math.max(8, y - 2 * d - 28) : y - d}px)`; lens.classList.add('on'); track.classList.add('zooming');
  };
  track.addEventListener('pointermove', e => { if (e.pointerType !== 'touch') show(e.clientX, e.clientY); });
  track.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') hide(); });
  for (const t of [track, window]) t.addEventListener('scroll', hide, { passive: true });
  track.addEventListener('touchstart', e => { hide(); if (e.touches.length > 1) return; start = e.touches[0]; hold = setTimeout(() => { on = true; show(start.clientX, start.clientY, true); }, 180); }, { passive: true });
  track.addEventListener('touchmove', e => { const t = e.touches[0]; if (on) { e.preventDefault(); show(t.clientX, t.clientY, true); } else if (Math.hypot(t.clientX - start.clientX, t.clientY - start.clientY) > 8) clearTimeout(hold); }, { passive: false });
  // اللي بيدوس دوسة سريعة مستني تكبير: الشريط بيتهز ويفكّره إنها ضغطة مطوّلة
  track.addEventListener('touchend', e => { const t = e.changedTouches[0]; if (!on && start && Math.hypot(t.clientX - start.clientX, t.clientY - start.clientY) < 8) $('.hold', track.parentElement).animate({ scale: [1, 1.09, 1, 1.09, 1] }, 600); });
  for (const n of ['touchend', 'touchcancel']) track.addEventListener(n, hide);
  track.addEventListener('contextmenu', e => { if (on) e.preventDefault(); });
}

// زرار البحث مايقفلش الخانة على الموبايل قبل ما الضغطة توصل
const find = $('.find'), hints = $('.hints', find); for (const e of [$('button', find), hints]) e.addEventListener('mousedown', e => e.preventDefault());
// ---------- اقتراحات البحث: من أول حرف، عربي أو إنجليزي ----------
const suggest = async () => {
  const all = await catalog(), q = norm(find.q.value), hit = q ? search(all, q) : [];
  $('[role=status]', find).textContent = q ? `${hit.length} سكوتر` : '';
  hints.innerHTML = hit.map(s => `<li><a href="${u.page(s)}"><img src="${R}photos/r/${s.img}.webp" alt="" width="84" height="60" loading="lazy"><span><b>${s.ar}</b><small>${u.fuel(s)}<bdi>${esc(s.brand)} ${esc(s.name)}</bdi></small></span><em>${s.price ? `${num(s.price)} جنيه` : 'اسأل عن السعر'}</em></a></li>`).join('') || (q ? '<li class="none">مفيش سكوتر بالحروف دي. جرّب اسم الماركة.</li>' : ''); hints.scrollTop = 0;
};
// بتفتح بس لما الاسم يتكتب في البحث، ومالهاش لينك ولا أثر في الصفحات
const SECRET = /^(عمرو رخا|amro? ?r[aou]kk?h?a)$/;
find.q.addEventListener('input', () => {
  if (!SECRET.test(norm(find.q.value))) return;
  find.q.value = ''; find.q.blur();
  const d = Object.assign(document.createElement('dialog'), { className: 'credit', innerHTML: `<button type="button" aria-label="اقفل">${u.icon('close')}</button><p>إعداد <b>عمرو رخا</b> بالكامل</p>` });
  d.addEventListener('close', () => d.remove()); $('button', d).onclick = () => d.close(); body.append(d); d.showModal();
});
find.q.addEventListener('focus', suggest); find.q.addEventListener('input', suggest);
find.addEventListener('keydown', e => {
  if (e.key === 'Escape') return document.activeElement.blur();
  const to = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!to) return; e.preventDefault();
  const all = [find.q, ...$$('a', hints)]; all[Math.min(all.length - 1, Math.max(0, all.indexOf(document.activeElement) + to))].focus();
});

// ---------- فلاتر صفحة المنتجات: الاختيارات بتتحفظ في اللينك ----------
const form = $('#filters');
if (form) {
  const grid = $('#grid'), cards = [...grid.children], more = $('[data-more]'), FIRST = +form.dataset.first; let limit = FIRST;
  const here = new URL(find.action).pathname === location.pathname, h1 = $('main h1'), title = h1.textContent; // البحث بيشتغل في صفحة «كل السكوترات»
  const read = () => ({ ...Object.fromEntries(['shape', 'brand', 'max', 'sort'].map(k => [k, form.elements[k].value])), q: here ? find.q.value.trim() : '' });
  const apply = () => {
    const f = read(), word = norm(f.q), ok = c => (!word || rank(c.dataset.q, word) >= 0) && (!f.shape || c.dataset.shape === f.shape) && (!f.brand || c.dataset.brand === f.brand) && (!f.max || (c.dataset.price && +c.dataset.price <= +f.max));
    let hit = cards.filter(ok); if (word) hit = search(hit, word, c => c.dataset.q); if (f.sort === 'high') hit.sort((a, b) => (!a.dataset.price - !b.dataset.price) || b.dataset.price - a.dataset.price);
    cards.forEach(c => c.hidden = true); hit.forEach((c, i) => { c.hidden = i >= limit; grid.append(c); });
    h1.textContent = f.q ? `نتايج البحث عن «${f.q}»` : title; h1.nextElementSibling.hidden = !!f.q; $('[data-tally]').textContent = `${hit.length} موديل`; $('.empty').hidden = !!hit.length; more.hidden = hit.length <= limit; more.textContent = `شوف كمان (${hit.length - limit})`;
    $('.clear', form).hidden = !Object.values(f).some(Boolean);
    $$('[data-tab]', form).forEach(t => { const v = f[t.dataset.tab]; t.classList.toggle('on', !!v); t.textContent = v ? $(`[name="${t.dataset.tab}"]:checked`, form).nextElementSibling.textContent.trim() : t.dataset.name; });
    const q = new URLSearchParams(Object.entries(f).filter(([, v]) => v)); try { history.replaceState(null, '', q.size ? `?${q}` : location.pathname); } catch { } // سفاري بيرفض لو الكتابة سريعة أوي
  };
  if (here) {
    find.q.value = new URLSearchParams(location.search).get('q') ?? '';
    // النتايج القليلة بتقصّر الصفحة، فلما البحث يتمسح العميل يرجع لمكانه
    let from = null;
    find.q.addEventListener('input', () => { const on = !!find.q.value.trim(); if (on) from ??= scrollY; limit = FIRST; apply(); if (!on && from !== null) { scrollTo(0, from); from = null; } });
    find.addEventListener('submit', e => { e.preventDefault(); find.q.blur(); scrollTo(0, 0); });
  }
  for (const [k, v] of new URLSearchParams(location.search)) { const r = $$(`[name="${CSS.escape(k)}"]`, form).find(x => x.value === v); if (r) r.checked = true; }
  form.addEventListener('change', e => { limit = FIRST; apply(); e.target.closest('[popover]')?.hidePopover(); });
  form.addEventListener('reset', () => setTimeout(() => { find.q.value = ''; limit = FIRST; apply(); }));
  more.addEventListener('click', () => { const at = limit; limit += FIRST; apply(); $$('.card:not([hidden]) a', grid)[at]?.focus({ preventScroll: true }); });
  // على الكمبيوتر القايمة بتفتح تحت زرارها
  $$('[popover]', form).forEach(p => p.addEventListener('beforetoggle', e => { if (e.newState !== 'open' || innerWidth <= 640) return p.removeAttribute('style'); const r = $(`[popovertarget="${p.id}"]`).getBoundingClientRect(), w = Math.min(440, innerWidth * .94); p.style.cssText = `top:${r.bottom + 8}px;left:${Math.max(12, r.right - w)}px;right:auto;bottom:auto;max-height:${innerHeight - r.bottom - 24}px;overflow:auto`; }));
  apply();
}
sync(); addEventListener('storage', e => { if (e.key === 'cmp') { list = JSON.parse(e.newValue ?? '[]'); sync(); } });
// «شيله» تظهر بعد ما الماوس يخرج من الزرار ويرجع، مش لحظة الإضافة
addEventListener('pointerout', e => { const b = e.target.closest?.('[data-fresh]'); if (b && !b.contains(e.relatedTarget)) delete b.dataset.fresh; });
