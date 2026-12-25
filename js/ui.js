// قوالب مشتركة بين البناء والمتصفح. R = الطريق لأول الموقع من الصفحة الحالية
import { FUEL, NOPRICE, num, priceWord, facts, scores } from './lib.js';
export const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
/** صف الهيرو: بُعد السكوتر عن اللي في النص (سالب يمين، موجب شمال)، ومكانه وحجمه حسب البُعد */
export const dist = (i, now, n) => { const d = (i - now + n) % n; return d > n / 2 ? d - n : d; };
export const spot = d => { const a = Math.min(Math.abs(d), 3); return `--x:${-Math.sign(d) * [0, .76, 1.21, 1.5][a]};--y:${[0, -.075, -.12, -.12][a]};--s:${[1, .66, .43, .3][a]};--o:${a > 2 ? '0;pointer-events:none' : 1};z-index:${5 - a}`; };
export const ui = R => {
  const icon = n => `<svg class="i" aria-hidden="true"><use href="${R}icons.svg?3#i-${n}"/></svg>`;
  /** صورة السكوتر وضلها. shade = مكان العجل على الأرض، وبيتحسب في البناء */
  const bike = (photo, shade, { size = 't', alt = '', eager } = {}) => { const [w, h] = size === 'h' ? [1000, 714] : [560, 400]; return `<span class="bike" style="${shade}"><img src="${R}photos/${size}/${photo}.webp" alt="${esc(alt)}" width="${w}" height="${h}"${eager ? ' fetchpriority="high" decoding="sync"' : ' loading="lazy" decoding="async"'}></span>`; };
  const price = s => `<p class="price">${s.price ? `<b>${num(s.price)}</b> جنيه` : `<b class="ask">${NOPRICE}</b>`}<small>${s.price ? priceWord(s) : '&nbsp;'}</small></p>`;
  const page = s => `${R}scooters/${s.slug}/`;
  const add = (s, cls = 'add') => `<button class="${cls}" type="button" data-cmp="${s.id}" aria-pressed="false" aria-label="ضيف ${esc(s.ar)} للمقارنة">${icon('compare')}<span>قارن</span></button>`;
  const fuel = s => `<span class="fuel ${s.fuel}">${icon(s.fuel)}${FUEL[s.fuel]}</span>`;
  const meta = s => { const f = facts(s, 2).map(x => x[2]); return `${fuel(s)}${f.length ? `<span>· ${f[0]}</span>` : ''}`; };
  const card = (s, { hidden } = {}) => `<li class="card ${s.fuel}" data-id="${s.id}" data-q="${esc(s.find ?? '')}" data-shape="${s.shape}" data-brand="${esc(s.brand)}" data-price="${s.price ?? ''}"${hidden ? ' hidden' : ''}><a href="${page(s)}"><span class="well">${bike(s.img, s.sh)}</span><h3>${s.ar}</h3></a><p class="meta">${meta(s)}</p>${price(s)}<div class="acts"><a class="btn" href="${page(s)}" aria-label="تفاصيل ${esc(s.ar)}">التفاصيل</a>${add(s)}</div></li>`;
  /** سكوترين قصاد بعض: الرقم الأحسن متعلّم عليه */
  const versus = (a, b, { change } = {}) => {
    const sc = scores([a, b]), rows = Object.entries(sc).filter(([, r]) => r.v[0] && r.v[1]).slice(0, 4), cap = s => s.fuel === 'petrol' ? s.cc : s.watt, unit = { 'الموتور': a.fuel === 'petrol' ? 'سي سي' : 'وات', 'السعر': 'جنيه', 'القوة': 'حصان', 'السرعة القصوى': 'كم/س', 'المدى بالشحنة': 'كم', 'الوزن': 'كيلو', 'تانك البنزين': 'لتر', 'أقصى حمولة': 'كيلو', 'استهلاك البنزين': 'لتر/100 كم' };
    if (rows.length < 4 && a.fuel === b.fuel && cap(a) && cap(b)) rows.push(['الموتور', { v: [cap(a), cap(b)], best: -1 }]);
    const side = (s, i) => `<div class="side"><a href="${page(s)}">${bike(s.side, s.ssh, { alt: s.ar })}<b>${s.ar}</b></a>${change === false ? '' : `<button type="button" class="swap" data-pick="${i}" aria-label="غيّر ${esc(s.ar)}">غيّر</button>`}</div>`;
    const cell = (r, i) => `<td${r.best === i ? ' class="win"' : ''}><span>${num(r.v[i])}</span>${r.best === i ? '<i class="sr">(الأحسن)</i>' : ''}</td>`;
    return `<div class="pair">${side(a, 0)}${side(b, 1)}</div>${rows.length ? `<table class="vs"><caption class="sr">${a.ar} و${b.ar}</caption><tbody>${rows.map(([k, r]) => `<tr>${cell(r, 0)}<th scope="row">${k.replace(' القصوى', '').replace(' بالشحنة', '')}<small>${unit[k]}</small></th>${cell(r, 1)}</tr>`).join('')}</tbody></table>` : '<p class="none">الأرقام المعلنة مش كفاية للمقارنة هنا. افتح المقارنة الكاملة.</p>'}`;
  };
  /** خانة في جزء المقارنة: فاضية بزرار، أو فيها السكوتر اللي العميل اختاره */
  const slot = (s, i) => s ? `<li class="full"><a href="${page(s)}"><img src="${R}photos/r/${s.img}.webp" alt="" width="84" height="60"><b>${s.ar}</b></a><button type="button" data-drop="${s.id}" aria-label="شيل ${esc(s.ar)} من المقارنة">${icon('close')}</button></li>` : `<li><button type="button" data-slot>${icon('plus')}<span>${['السكوتر الأول', 'السكوتر التاني', 'تالت لو حابب'][i]}</span></button></li>`;
  return { R, icon, bike, price, page, add, card, fuel, meta, versus, slot };
};
