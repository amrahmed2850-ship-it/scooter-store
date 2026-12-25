// منطق مشترك بين البناء (node) والمتصفح: أرقام، مواصفات، بحث، ومين يكسب في المقارنة
export const FUEL = { electric: 'كهرباء', petrol: 'بنزين' };
export const NOPRICE = 'اسأل عن السعر';
export const num = n => n.toLocaleString('en-US');
export const motor = s => s.watt ? `${num(s.watt)} وات` : s.cc ? `${s.cc} سي سي` : '';
export const rangeOf = s => s.range && (s.range[0] ? `${s.range[0]} إلى ${s.range[1]} كم` : `لحد ${s.range[1]} كم`);
export const priceWord = s => !s.price ? 'السعر من المعرض' : s.own ? 'سعر المعرض' : s.py ? `سعر استرشادي من ${s.py}` : 'سعر استرشادي';
/** ترتيب بالسعر، واللي من غير سعر دايمًا في الآخر */
export const byPrice = (dir = 1) => (a, b) => (!a.price - !b.price) || (a.price - b.price) * dir || 0;

const FACTS = {
  petrol: [['engine', 'الموتور', motor], ['power', 'القوة', s => s.hp && `${s.hp} حصان`], ['speed', 'السرعة', s => s.speed && `${s.speed} كم/س`], ['tank', 'التانك', s => s.tank && `${s.tank} لتر`], ['weight', 'الوزن', s => s.kg && `${s.kg} كيلو`]],
  electric: [['range', 'المدى بالشحنة', rangeOf], ['speed', 'السرعة', s => s.speed && `${s.speed} كم/س`], ['engine', 'الموتور', motor], ['charge', 'الشحن', s => s.charge], ['load', 'بيشيل', s => s.load && `${s.load} كيلو`], ['weight', 'الوزن', s => s.kg && `${s.kg} كيلو`]] };
/** أهم الأرقام المعروفة بس: [أيقونة، اسم، قيمة] */
export const facts = (s, n) => FACTS[s.fuel].map(([i, l, f]) => [i, l, f(s)]).filter(x => x[2]).slice(0, n);

/** كل المواصفات المعروفة: { اسم: قيمة } */
export const specs = s => Object.fromEntries([
  ['بيشتغل بـ', FUEL[s.fuel]], ['الشكل', s.kind], ['الماركة', s.brand], ['الموتور', motor(s)], ['القوة', s.hp && `${s.hp} حصان`], ['السرعة القصوى', s.speed && `${s.speed} كم/س`],
  ['المدى بالشحنة', rangeOf(s)], ['وقت الشحن', s.charge], ['استهلاك البنزين', s.use && `${s.use} لتر لكل 100 كم`], ['تانك البنزين', s.tank && `${s.tank} لتر`],
  ['الوزن', s.kg && `${s.kg} كيلو`], ['ارتفاع الكرسي', s.seat && `${s.seat / 10} سم`], ['أقصى حمولة', s.load && `${s.load} كيلو`], ...s.more].filter(r => r[1]));
export const GROUPS = [
  ['النوع', 'tag', ['بيشتغل بـ', 'الشكل', 'الماركة']],
  ['الموتور والأداء', 'engine', ['الموتور', 'السعة الفعلية', 'القوة', 'أقصى قدرة للموتور', 'العزم', 'السرعة القصوى', 'التبريد', 'نظام الوقود', 'استهلاك البنزين', 'تانك البنزين']],
  ['البطارية والشحن', 'charge', ['المدى بالشحنة', 'وقت الشحن', 'البطارية', 'ضمان البطارية']],
  ['المقاسات والوزن', 'weight', ['الوزن', 'أقصى حمولة', 'ارتفاع الكرسي', 'الارتفاع عن الأرض', 'الطول × العرض × الارتفاع', 'الطول × العرض', 'بين العجلتين', 'العجل', 'الكاوتش', 'الكاوتش الأمامي', 'الكاوتش الخلفي']],
  ['الأمان والتجهيزات', 'brake', ['الفرامل', 'الأمان', 'الإضاءة', 'الشاشة', 'الرجوع للخلف', 'إضافات']]];
/** مواصفات بتخص نوع واحد، فمكانها فاضي عند التاني مش «مش معلن» */
export const ONLY = { petrol: ['السعة الفعلية', 'التبريد', 'نظام الوقود', 'استهلاك البنزين', 'تانك البنزين'], electric: ['أقصى قدرة للموتور', 'المدى بالشحنة', 'وقت الشحن', 'البطارية', 'ضمان البطارية'] };

// [المفتاح، الاتجاه الأحسن، كلمة المكسب، الوحدة، اسم الصف في الجدول]
const METRICS = [['price', -1, 'أوفر', 'جنيه', 'السعر'], ['hp', 1, 'أقوى', 'حصان', 'القوة'], ['speed', 1, 'أسرع', 'كم/س', 'السرعة القصوى'], ['far', 1, 'بيمشي أبعد', 'كم بالشحنة', 'المدى بالشحنة'], ['kg', -1, 'أخف', 'كيلو', 'الوزن'], ['tank', 1, 'تانكه أكبر', 'لتر', 'تانك البنزين'], ['load', 1, 'بيشيل أكتر', 'كيلو', 'أقصى حمولة'], ['use', -1, 'أوفر في البنزين', 'لتر لكل 100 كم', 'استهلاك البنزين']];
const val = (s, k) => k === 'far' ? s.range?.[1] : s[k];
/** أسعار من سنين مختلفة مالهاش مقارنة عادلة */
export const mixedYears = list => new Set(list.filter(s => s.price).map(s => s.own ? 0 : s.py ?? 0)).size > 1;
/** قيم الصف الرقمي ومين الأحسن فيه: { اسم الصف: { v: [أرقام], best: ترتيب الأحسن أو -1, say } }. الرقم الناقص مبيتقارنش */
export const scores = list => Object.fromEntries(METRICS.map(([k, dir, word, unit, row]) => {
  const v = list.map(s => val(s, k) ?? null), known = v.map((n, i) => [n, i]).filter(x => x[0]).sort((a, b) => (b[0] - a[0]) * dir);
  const fair = known.length > 1 && known[0][0] !== known[1][0] && !(k === 'price' && mixedYears(list));
  const sure = v.every((n, i) => n || ONLY[list[i].fuel === 'petrol' ? 'electric' : 'petrol'].includes(row)); // «أسرع» محتاجة إن سرعة الكل تكون معلنة
  return [row, { v, best: fair ? known[0][1] : -1, say: fair && sure ? `${word} ${num(+Math.abs(known[0][0] - known[1][0]).toFixed(1))} ${unit}` : '' }];
}));
/** مكاسب كل سكوتر بالترتيب: [['أوفر 14,500 جنيه'], ['أقوى 6.3 حصان', …]] */
export const wins = list => { const sc = Object.values(scores(list)); return list.map((_, i) => sc.filter(x => x.best === i && x.say).map(x => x.say)); };

const ride = s => ['واقف', '3 عجلات'].indexOf(s.shape); // واقف، 3 عجلات، ولا قاعد على عجلتين
/** أقرب منافسين: نفس الوقود والركوب والشكل وأقرب سعر أو موتور. المقارنات الجاهزة الأول */
export const rivals = (s, list, pairs = []) => {
  const ready = pairs.filter(p => p.includes(s.id)).map(p => p.find(i => i !== s.id));
  const far = x => (ready.includes(x.id) ? -1e9 : 0) + (x.fuel !== s.fuel) * 1e8 + (ride(x) !== ride(s)) * 5e7 + (x.kind !== s.kind) * 1e7 + (s.price && x.price ? Math.abs(s.price - x.price) : 1e6 + Math.abs((s.cc ?? s.watt ?? 0) - (x.cc ?? x.watt ?? 0)));
  return list.filter(x => x.id !== s.id).sort((a, b) => far(a) - far(b));
};

/** بيوحّد الكتابة العربي عشان «أفيا» تطلع لما تكتب «افيا» */
export const norm = t => String(t).toLowerCase().replace(/[\u064b-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[-_\s]+/g, ' ').trim();
export const matches = (text, q) => norm(q).split(' ').every(w => text.includes(w));
/** ترتيب نتيجة البحث: 0 الاسم أو الماركة بتبدأ بالحروف دي، 1 كلمة في الاسم بتبدأ بيها، 2 كتابة تانية للماركة أو المواصفات، -1 مش مناسب.
    text = الاسم | الماركة | الاسم الإنجليزي | كتابة تانية للماركة | الوقود والشكل */
export const rank = (text, query) => {
  const q = norm(query), p = text.split(' | '), has = n => q.split(' ').every(w => ` ${p.slice(0, n).join(' ')}`.includes(` ${w}`));
  return p.slice(0, 3).some(t => t.startsWith(q)) ? 0 : has(3) ? 1 : (q.length > 1 && has(4)) || (q.length > 2 && matches(text, q)) ? 2 : -1;
};
/** السكوترات اللي بتبدأ بالحروف دي، الأقرب الأول */
export const search = (list, q, text = s => s.find) => list.map(s => [rank(text(s), q), s]).filter(x => x[0] >= 0).sort((a, b) => a[0] - b[0]).map(x => x[1]);
