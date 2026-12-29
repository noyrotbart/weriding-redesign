const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const isEn = () => root.lang === 'en';
const wa = text => 'https://wa.me/436601523171?text=' + encodeURIComponent(text);

/* Price calculator. Winter 2026/27, euro per day: [first person, each extra person] */
const PRICE = { two: [198, 30], three: [285, 40], noon: [173, 30] };
const PLAN = {
  he: { two: 'שעתיים', three: 'שלוש שעות', noon: 'שעתיים בהנחת צהריים (13:30-15:30)' },
  en: { two: 'two hours', three: 'three hours', noon: 'two hours on the afternoon deal (13:30-15:30)' }
};
const calc = $('#calc');
const count = { people: 2, days: 1 };
const MAX = { people: 6, days: 14 };
const picked = n => $(`input[name=${n}]:checked`, calc).value;
const total = () => {
  const [first, extra] = PRICE[picked('plan')];
  return (first + extra * (count.people - 1)) * count.days;
};
function draw() {
  for (const k in count) {
    $('#' + k).textContent = count[k];
    $(`[data-f=${k}][data-d="-1"]`).disabled = count[k] <= 1;
    $(`[data-f=${k}][data-d="1"]`).disabled = count[k] >= MAX[k];
  }
  $('#total').textContent = '€' + total().toLocaleString('en-US');
}
$$('[data-f]').forEach(b => b.addEventListener('click', () => {
  count[b.dataset.f] += +b.dataset.d;
  draw();
}));
calc.addEventListener('change', draw);

function message() {
  const plan = PLAN[root.lang][picked('plan')], ski = picked('sport') === '1', { people: p, days: d } = count;
  return isEn()
    ? `Hi, I came from the WE.RIDING website. We want a ${ski ? 'ski' : 'snowboard'} lesson: ${plan}, people: ${p}, days: ${d}. The site estimated €${total()}. When are you free?`
    : `היי, הגעתי מהאתר של WE.RIDING. אשמח לתאם שיעור ${ski ? 'סקי' : 'סנובורד'}: ${plan}, משתתפים: ${p}, ימים: ${d}. הערכת המחיר באתר: €${total()}. מתי יש מקום?`;
}
calc.addEventListener('submit', e => {
  e.preventDefault();
  window.open(wa(message()), '_blank', 'noopener');
});

/* Ticker */
const WORDS = {
  he: ['סנובורד', '*Penken', 'סקי', '*Zillertal', 'פריסטייל', '*Kaiserschmarrn', 'אוף־פיסט', '*Servus!', 'מתחילים', '*Tirol', 'בעברית', '*Mayrhofen'],
  en: ['Snowboard', '*Penken', 'Ski', '*Zillertal', 'Freestyle', '*Kaiserschmarrn', 'Off-piste', '*Servus!', 'Beginners', '*Tirol', 'In Hebrew', '*Mayrhofen']
};
const ticker = () => {
  const once = WORDS[root.lang].map(w => w[0] === '*' ? `<span class="de">${w.slice(1)}</span>` : `<span>${w}</span>`).join('');
  $('#tick').innerHTML = once.repeat(4);
};

/* Language: Hebrew lives in the HTML, English in data-en attributes */
const texts = $$('[data-en]').map(el => ({ el, he: el.textContent }));
const alts = $$('[data-en-alt]').map(el => ({ el, he: el.alt }));
const labels = $$('[data-en-label]').map(el => ({ el, he: el.getAttribute('aria-label') }));
const titles = { he: document.title, en: 'WE.RIDING | Ski and snowboard lessons in Hebrew, Austria' };
function setLang(l) {
  const en = l === 'en';
  root.lang = l;
  root.dir = en ? 'ltr' : 'rtl';
  document.title = titles[l];
  texts.forEach(n => n.el.textContent = en ? n.el.dataset.en : n.he);
  alts.forEach(n => n.el.alt = en ? n.el.dataset.enAlt : n.he);
  labels.forEach(n => n.el.setAttribute('aria-label', en ? n.el.dataset.enLabel : n.he));
  $$('[data-he-msg]').forEach(a => {
    a.href = wa(en ? a.dataset.enMsg : a.dataset.heMsg);
    a.target = '_blank';
    a.rel = 'noopener';
  });
  $('#lang').textContent = en ? 'עברית' : 'English';
  $('#lang').lang = en ? 'he' : 'en';
  ticker();
  draw();
}
$('#lang').addEventListener('click', () => setLang(isEn() ? 'he' : 'en'));

/* Mobile menu */
const nav = $('#nav'), burger = $('#burger');
const menu = open => { nav.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); };
burger.addEventListener('click', () => menu(!nav.classList.contains('open')));
nav.addEventListener('click', e => e.target.closest('a') && menu(false));

setLang(location.hash === '#en' ? 'en' : 'he');
