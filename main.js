// Small interactions for the page. The text lives in index.html.
const D = {"boil":[-26.4,-24.3,-22.3,-20.5,-18.8,-17.1,-15.6,-14.1,-12.7,-11.4,-10.1,-8.8,-7.6,-6.5,-5.4,-4.3,-3.2,-2.2,-1.2,-0.3,0.7,1.6,2.5,3.3,4.2,5.0,5.8,6.6,7.4,8.2,8.9,9.7,10.4,11.1,11.8,12.5,13.1,13.8,14.5,15.1,15.7,16.4,17.0,17.6,18.2,18.8,19.3,19.9,20.5,21.0,21.6,22.1,22.6,23.2,23.7,24.2,24.7,25.2,25.7,26.2,26.7,27.2,27.7,28.1,28.6,29.1,29.5,30.0,30.4,30.9,31.3,31.8,32.2,32.6,33.1,33.5,33.9,34.3,34.7,35.1,35.5,35.9,36.3,36.7,37.1,37.5,37.9,38.3,38.6,39.0,39.4,39.8,40.1,40.5,40.9,41.2,41.6,41.9,42.3,42.6,43.0,43.3,43.7,44.0,44.3,44.7,45.0,45.3,45.7,46.0,46.3]};
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const deg = (t) => (t < 0 ? '−' : '') + Math.abs(t).toFixed(1) + ' °C';

// 1. Pressure and boiling temperature of R-134a
const bR = $('#boil-r');
function boil() {
  const p = +bR.value, t = D.boil[Math.round((p - 1) * 10)];
  $('#boil-t').textContent = deg(t);
  $('#boil-p').textContent = p.toFixed(1) + ' bar';
  $('#boil-m').style.left = Math.min(100, Math.max(0, (t + 26) / 80 * 100)) + '%';
  $('#boil-s').textContent = t < 0 ? 'Cold enough to freeze water from the air.' : t < 25 ? 'Cool, but no frost.' : 'Hotter than the room, so the heat goes out.';
  bR.setAttribute('aria-valuetext', `${p.toFixed(1)} bar, boils at ${deg(t)}`);
  $('#boil').classList.toggle('hot', t >= 25);
}
bR.addEventListener('input', boil);
$$('#boil [data-p]').forEach((b) => b.addEventListener('click', () => { bR.value = b.dataset.p; boil(); }));

// 2. Scrolling: light up the part being read, and freeze the coil step by step
const steps = $$('.steps li'), machine = $('#machine'), stages = $$('.stages li'), freeze = $('#freeze');
const still = matchMedia('(prefers-reduced-motion: reduce)');
// The step that is being read is the last one whose title has come up past the reading line.
function reading(list, picture) {
  const phone = innerWidth < 900, top = phone ? picture.getBoundingClientRect().bottom : 0;
  const line = top + (innerHeight - top) * (phone ? 0.6 : 0.72);
  let n = 0;
  list.forEach((li, i) => { if (li.firstElementChild.getBoundingClientRect().top < line) n = i; });
  return n;
}
let queued = false;
function onScroll() {
  queued = false;
  const s = steps[reading(steps, $('.photo'))];
  if (machine.dataset.on !== s.dataset.part) { machine.dataset.on = s.dataset.part; steps.forEach((x) => x.classList.toggle('on', x === s)); }
  const f = String(reading(stages, $('.stage')) + 1);
  if (freeze.dataset.f !== f) { freeze.dataset.f = f; stages.forEach((x, i) => x.classList.toggle('on', String(i + 1) === f)); }
}
addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } }, { passive: true });
addEventListener('resize', onScroll);
onScroll();
$$('#machine [data-go]').forEach((a) => a.addEventListener('click', () => steps.find((s) => s.dataset.part === a.dataset.go).scrollIntoView({ block: 'center', behavior: still.matches ? 'auto' : 'smooth' })));

// 3. Highlight one process in all three diagrams
const SAY = {
  12: 'Compress: the pressure goes from 1.78 to 9.29 bar and the gas heats up from −13 to 43 °C.',
  23: 'Reject heat: the gas cools at 9.29 bar, becomes liquid at 37 °C, and gives 173.8 kJ/kg to the room.',
  34: 'Expand: the capillary tube drops the pressure back to 1.78 bar. The enthalpy does not change, and 33% turns into vapor.',
  41: 'Absorb heat: the rest boils at −13 °C and takes in 139.4 kJ/kg. This is the cooling.',
};
const charts = $('.charts'), idle = $('#psay').textContent;
$$('.proc button').forEach((b) => {
  b.setAttribute('aria-pressed', 'false');
  b.addEventListener('click', () => {
    const on = b.getAttribute('aria-pressed') !== 'true';
    $$('.proc button').forEach((x) => x.setAttribute('aria-pressed', String(x === b && on)));
    if (on) charts.dataset.k = b.dataset.k; else delete charts.dataset.k;
    $('#psay').textContent = on ? SAY[b.dataset.k] : idle;
  });
});

// 4. Switch the drawing on
const pw = $('#power'), cy = $('#cycle');
pw.addEventListener('click', () => {
  const on = !cy.classList.contains('run');
  cy.classList.toggle('run', on); pw.setAttribute('aria-pressed', String(on)); pw.textContent = on ? 'Switch it off' : 'Switch it on';
});

boil();

// Open the page with ?edit at the end of the link to change the text.
if (new URLSearchParams(location.search).has('edit')) { const s = document.createElement('script'); s.src = 'edit.js'; document.body.append(s); }
