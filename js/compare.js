// صفحة المقارنة: لحد 3 سكوترات، والرقم الأحسن في كل صف متعلّم عليه. اللينك بيشيل الاختيار فينفع يتبعت
import all, { PAIRS } from './catalog.js';
import { GROUPS, ONLY, specs, scores, wins, mixedYears, rivals, num, priceWord, NOPRICE } from './lib.js';
import { ui } from './ui.js';
import { choose, setList, getList, toast, MAX } from './app.js';
const R = document.documentElement.dataset.root, u = ui(R), box = document.getElementById('compare'), by = id => all.find(s => s.id === id);
const asked = new URLSearchParams(location.search).get('s')?.split(','); let ids = [...new Set(asked ?? getList())].filter(by).slice(0, MAX), diff = false;

const pick = (s, i) => `<article class="pick ${s.fuel}"><a class="scene ${s.fuel}" href="${u.page(s)}">${u.bike(s.side, s.ssh, { alt: s.ar, eager: true })}</a><h2>${s.ar}</h2><p class="kind">${u.fuel(s)}<span>· ${s.kind}</span></p>${u.price(s)}<button type="button" class="chg" data-set="${i}" aria-label="غيّر ${s.ar}">غيّر</button><button type="button" class="x" data-rm="${i}" aria-label="شيل ${s.ar}">${u.icon('close')}</button></article>`;
const slot = i => `<button type="button" class="slot" data-set="${i}">${u.icon('plus')}${i > 1 ? 'ضيف سكوتر تالت' : i ? 'اختار التاني' : 'اختار الأول'}</button>`;
const best = n => `أحسن في ${n === 1 ? 'حاجة واحدة' : n === 2 ? 'حاجتين' : `${n} حاجات`}`;
const li = (i, c, t) => `<li class="${c}">${u.icon(i)}<span>${t}</span></li>`;
/** اللي معلن لواحد بس مش مقارنة، فبينزل في جزء مقفول تحت */
const table = (items, extra) => {
  const all = items.map(specs), sc = scores(items), cell = (row, s, i) => {
    const r = sc[row], best = r?.best === i, v = row === 'السعر' ? (s.price ? `${num(s.price)} جنيه` : null) : all[i][row];
    if (!v) return `<td role="cell" class="unk">${row === 'السعر' ? NOPRICE : ONLY[s.fuel === 'petrol' ? 'electric' : 'petrol'].includes(row) ? '<span aria-label="مالوش علاقة بالنوع ده">—</span>' : 'مش معلن'}</td>`;
    const top = r && Math.max(...r.v.filter(Boolean));
    return `<td role="cell"${best ? ' class="win"' : ''}><span>${v}</span>${best ? '<i class="sr">(الأحسن)</i>' : ''}${row === 'السعر' ? `<small>${priceWord(s)}</small>` : ''}${r && r.v[i] && r.v.filter(Boolean).length > 1 ? `<span class="meter" aria-hidden="true"><i style="--p:${Math.round(r.v[i] / top * 100)}%"></i></span>` : ''}</td>`;
  };
  const rows = keys => keys.filter(k => k === 'السعر' ? items.some(s => s.price) : all.some(v => v[k])).filter(k => k === 'السعر' || (items.filter((s, i) => all[i][k] || ONLY[s.fuel === 'petrol' ? 'electric' : 'petrol'].includes(k)).length < 2) === extra)
    .filter(k => k !== 'السعر' || !extra).filter(k => extra || !diff || new Set(items.map((s, i) => k === 'السعر' ? s.price : all[i][k])).size > 1);
  const count = groups => groups.reduce((n, g) => n + g[2].length, 0), groups = [['السعر والنوع', 'tag', ['السعر', ...GROUPS[0][2]]], ...GROUPS.slice(1)].map(([t, i, k]) => [t, i, rows(k)]).filter(g => g[2].length);
  if (extra && !groups.length) return '';
  const html = `<table class="big" role="table" style="--n:${items.length}" aria-label="مقارنة المواصفات"><thead role="rowgroup"><tr role="row"><td role="cell"></td>${items.map(s => `<th role="columnheader" scope="col"><img src="${R}photos/r/${s.side}.webp" alt="" width="70" height="50">${s.ar}</th>`).join('')}</tr></thead><tbody role="rowgroup">${groups.map(([t, i, keys]) => `<tr role="row" class="group"><th role="rowheader" scope="rowgroup">${u.icon(i)}${t}</th></tr>${keys.map(k => `<tr role="row"><th role="rowheader" scope="row">${k}</th>${items.map((s, n) => cell(k, s, n)).join('')}</tr>`).join('')}`).join('')}</tbody></table>`;
  return extra ? `<details class="extra"><summary>مواصفات معلنة لواحد منهم بس (${count(groups)})</summary>${html}</details>` : html;
};
const draw = () => {
  const items = ids.map(by), n = items.length;
  history.replaceState(null, '', ids.length ? `?s=${ids}` : location.pathname); setList(ids);
  const w = wins(items), many = n > 1, wa = box.dataset.wa, names = items.map(s => s.ar).join(' و');
  box.innerHTML = `<div class="cols heads${many ? '' : ' start'}" style="--n:${n}">${many ? `<div class="corner">${n < MAX ? slot(n) : ''}</div>` : ''}${items.map(pick).join('')}${many ? '' : [0, 1].slice(n).map(slot).join('')}</div>${many ? `
<div class="cols verdict" style="--n:${n}"><h2>الخلاصة</h2>${items.map((s, i) => `<div><h3>${s.ar}${w[i].length ? `<small>${best(w[i].length)}</small>` : ''}</h3><ul>${w[i].map(t => `<li class="gain"><span>${t}</span></li>`).join('')}${s.good.map(t => li('check', '', t)).join('')}${(s.note ?? []).slice(0, 2).map(t => li('warn', 'but', t)).join('')}</ul></div>`).join('')}</div>
<div class="bar"><h2>كل المواصفات</h2><label class="switch"><input type="checkbox" role="switch" id="diff"${diff ? ' checked' : ''}>الفروق بس</label></div>${table(items, false)}${table(items, true)}
<p class="tip">المقارنة على الأرقام المعلنة بس.${mixedYears(items) ? ' الأسعار من قوايم سنين مختلفة، فمحسبناش الفرق بينها.' : ''}</p><p class="go"><a class="btn wa" ${wa ? `href="https://wa.me/${wa}?text=${encodeURIComponent(`السلام عليكم، محتار بين ${names}: ${location.href}`)}" target="_blank" rel="noopener"` : 'href="#contact" data-demo="رقم واتساب المعرض لسه ما اتكتبش في shop.js"'}>${u.icon('whatsapp')}اسأل عنهم</a><button type="button" class="btn line" data-share>${u.icon('share')}شارك المقارنة</button></p>` : `<p class="tip">${items.length ? 'اختار السكوتر التاني، أو ابدأ بمقارنة جاهزة من تحت.' : 'اختار سكوترين، أو ابدأ بمقارنة جاهزة من تحت.'}</p>`}`;
};
box.addEventListener('click', async e => {
  const t = q => e.target.closest(q); let b;
  if ((b = t('[data-rm]'))) { ids.splice(+b.dataset.rm, 1); draw(); }
  else if ((b = t('[data-set]'))) { const i = +b.dataset.set, base = by(ids[0]), got = await choose({ title: 'اختار سكوتر للمقارنة', skip: ids, first: base ? rivals(base, all, PAIRS).slice(0, 5).map(s => s.id) : [] }); if (got) { ids[i] = got; ids = ids.filter(Boolean); draw(); } }
  else if (t('[data-share]')) { const link = { title: ids.map(id => by(id).ar).join(' ولا '), url: location.href }; try { if (navigator.share) await navigator.share(link); else { await navigator.clipboard.writeText(link.url); toast('اللينك اتنسخ. ابعته لأي حد.'); } } catch (err) { if (err.name !== 'AbortError') toast('مقدرناش ننسخ اللينك. انسخه من فوق.'); } }
});
box.addEventListener('change', e => { if (e.target.id === 'diff') { diff = e.target.checked; const y = scrollY; draw(); scrollTo(0, y); document.getElementById('diff').focus({ preventScroll: true }); } });
draw();
