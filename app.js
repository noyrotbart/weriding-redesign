const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const form = $('#build');
const field = n => form.elements[n];

// Winter 2026-2027 prices in euro: [first person, each extra person], per day
const PRICE = { two: [198, 30], three: [285, 40], noon: [173, 30] };

const ruler = document.createElement('span');
ruler.style.cssText = 'position:absolute;visibility:hidden;white-space:pre;top:0;left:0';
document.body.appendChild(ruler);
const chosen = s => s.options[s.selectedIndex].textContent.trim();

function fit(s) {
  const c = getComputedStyle(s);
  for (const p of ['fontFamily', 'fontSize', 'fontWeight', 'fontStretch']) ruler.style[p] = c[p];
  ruler.textContent = chosen(s);
  s.style.width = Math.ceil(ruler.getBoundingClientRect().width + 14) + 'px';
}

function total() {
  const [first, extra] = PRICE[field('plan').value];
  return (first + extra * (field('people').value - 1)) * field('days').value;
}

function update() {
  $$('select', form).forEach(fit);
  $('#total').textContent = '€' + total().toLocaleString('en-US');
}

function message() {
  const t = n => chosen(field(n));
  return root.lang === 'en'
    ? `Hi, I came from the WE.RIDING website. We want a ${t('sport')} lesson, ${t('plan')} ${t('people')}, on ${t('days')}. Our level: ${t('level')}. Arriving ${t('when')}. The site estimated €${total()}.`
    : `היי, הגעתי מהאתר של WE.RIDING. מחפשים שיעור ${t('sport')} של ${t('plan')} ${t('people')}, למשך ${t('days')}. הרמה שלנו: ${t('level')}. מגיעים ${t('when')}. הערכת המחיר באתר: €${total()}.`;
}

form.addEventListener('change', update);
form.addEventListener('submit', e => {
  e.preventDefault();
  window.open('https://wa.me/436601523171?text=' + encodeURIComponent(message()), '_blank', 'noopener');
});

$$('.pick').forEach(b => b.addEventListener('click', () => {
  field('level').selectedIndex = +b.dataset.level;
  update();
  form.scrollIntoView({ block: 'end' });
  field('level').focus({ preventScroll: true });
}));

// Hebrew is in the HTML, English in data-en attributes
const texts = $$('[data-en]').map(el => ({ el, he: el.textContent }));
const alts = $$('[data-en-alt]').map(el => ({ el, he: el.alt }));
const labels = $$('[data-en-label]').map(el => ({ el, he: el.getAttribute('aria-label') }));
const titles = { he: document.title, en: 'WE.RIDING | Snowboard and ski lessons in Hebrew, Mayrhofen' };

function setLang(l) {
  const en = l === 'en';
  root.lang = l;
  root.dir = en ? 'ltr' : 'rtl';
  document.title = titles[l];
  texts.forEach(n => n.el.textContent = en ? n.el.dataset.en : n.he);
  alts.forEach(n => n.el.alt = en ? n.el.dataset.enAlt : n.he);
  labels.forEach(n => n.el.setAttribute('aria-label', en ? n.el.dataset.enLabel : n.he));
  $('#lang').textContent = en ? 'עברית' : 'English';
  $('#lang').lang = en ? 'he' : 'en';
  update();
}
$('#lang').addEventListener('click', () => setLang(root.lang === 'en' ? 'he' : 'en'));
setLang(location.hash === '#en' ? 'en' : 'he');

document.fonts?.ready.then(update);
addEventListener('resize', update);
new IntersectionObserver(([e]) => $('#float').classList.toggle('on', !e.isIntersecting)).observe($('.hero'));
