import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { page } from '../scripts/build.mjs';
import { biography } from '../scripts/biography.mjs';
import { initializeCoverageMotion } from '../public/coverage-motion.js';

const css = await readFile(new URL('../public/styles.css', import.meta.url), 'utf8');
const review = css.slice(css.indexOf('/* BugSmash Dec 4 review'));

for (const lang of ['en', 'es']) {
  const en = lang === 'en';
  const html = page(lang);

  test(`${lang}: nav link reads "Become an Agent" (BugSmash #68)`, () => {
    assert.match(html, new RegExp(`class="section-link careers-link" href="https://ivan\\.vanbergins\\.com/">${en ? 'Become an Agent' : 'Conviértase en agente'}</a>`));
    assert.doesNotMatch(html, en ? />Careers</ : />Oportunidades profesionales</);
  });

  test(`${lang}: trust strip starts with a link to the footer social links (BugSmash #62)`, () => {
    const trust = html.match(/<div class="trust"><div class="wrap">([\s\S]*?)<\/div><\/div>/)[1];
    assert.ok(trust.startsWith('<a class="social-jump" href="#social">'));
    assert.ok(trust.includes(en ? 'Follow Our Social Media' : 'Síganos en redes sociales'));
    assert.match(html, /<section class="follow-along" id="social"/);
  });

  test(`${lang}: footer social links come before the Van Berg logo (BugSmash #67)`, () => {
    const footer = html.slice(html.indexOf('<footer'));
    assert.ok(footer.indexOf('class="footer-links"') < footer.indexOf('class="agency-logo"'));
  });

  test(`${lang}: biography ends with the client's single specialty sentence (BugSmash #60)`, () => {
    assert.equal(biography[lang].length, 4);
    const last = en
      ? 'Today, I specialize in Medicare Advantage, Medicare Supplement, Prescription Drug Plans, and employer group health insurance, with a passion for simplifying insurance and helping people make confident decisions.'
      : 'Hoy me especializo en Medicare Advantage, Medicare Supplement, planes de medicamentos recetados y seguros de salud grupales para empleadores, con la pasión de simplificar los seguros y ayudar a las personas a tomar decisiones con confianza.';
    assert.equal(biography[lang].at(-1), last);
    assert.ok(html.includes(`<p>${last}</p>`));
  });
}

test('clicking a service illustration selects the same topic as its tab (BugSmash #63)', () => {
  const node = (dataset = {}) => ({ dataset, hidden: false, attrs: {}, events: {}, classes: new Set(),
    setAttribute(k, v) { this.attrs[k] = v; }, getAttribute(k) { return this.attrs[k]; },
    addEventListener(k, fn) { this.events[k] = fn; }, click() { this.events.click?.(); },
    get classList() { return { add: c => this.classes.add(c), remove: c => this.classes.delete(c), toggle: (c, v) => v ? this.classes.add(c) : this.classes.delete(c) }; } });
  const ids = ['doctors', 'prescriptions', 'costs'];
  const panels = ids.map(id => node({ detail: id })), buttons = ids.map(id => node({ focus: id })), arts = ids.map(id => node({ art: id }));
  const controls = node(), root = node();
  root.querySelectorAll = s => ({ '[data-detail]': panels, '[data-focus]': buttons, '[data-art]': arts }[s]);
  root.querySelector = s => s === '[data-focus-controls]' ? controls : s === '[data-focus]' ? buttons[0]
    : buttons.find(b => s === `[data-focus="${b.dataset.focus}"]`) || panels.find(p => s === `[data-detail="${p.dataset.detail}"]`);
  const doc = node(); doc.querySelectorAll = s => s === '[data-coverage-moment]' ? [root] : [];
  initializeCoverageMotion(doc, { matchMedia: () => ({ matches: true }) });
  arts[2].events.click();
  assert.deepEqual(buttons.map(b => b.attrs['aria-pressed']), ['false', 'false', 'true']);
  assert.deepEqual(panels.map(p => p.hidden), [true, true, false]);
  assert.ok(arts[2].classes.has('is-selected') && !arts[0].classes.has('is-selected'));
  assert.match(review, /\.is-enhanced \.care-orbit\{cursor:pointer\}/);
});

test('review CSS: corner logo, side badges, wider About, black form and tab text', () => {
  assert.match(review, /\.site-header-shell \.header\{max-width:none;width:calc\(100% - 64px\)\}/);
  assert.match(review, /\.senior-hero \.directory-badges\{grid-column:2;grid-row:1;flex-direction:column/);
  assert.match(review, /#about \.about-layout\{width:min\(1440px,calc\(100% - 64px\)\);grid-template-columns:minmax\(0,\.62fr\) minmax\(0,1\.38fr\)\}/);
  assert.match(review, /\.coverage-moment \.coverage-focus-controls button,[^{]*\{color:#141414\}/);
  assert.match(review, /\.request-prototype \.request-fields label[^{]*\{color:#141414\}/);
  assert.doesNotMatch(review, /font-size:(?:[0-9]|1[0-5])px[^}]*\.request|\.request[^{]*\{[^}]*font-size:(?:[0-9]|1[0-5])px/);
});
