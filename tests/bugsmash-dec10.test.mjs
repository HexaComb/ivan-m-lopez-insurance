import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { page } from '../scripts/build.mjs';

const css = await readFile(new URL('../public/styles.css', import.meta.url), 'utf8');
const review = css.slice(css.indexOf('/* BugSmash Dec 10 review'));

for (const lang of ['en', 'es']) {
  const html = page(lang);

  test(`${lang}: Contact Us comes before Questions in the menu, each with its own target (BugSmash #77)`, () => {
    const nav = html.match(/<nav class="nav"[\s\S]*?<\/nav>/)[0];
    const links = [...nav.matchAll(/href="#([a-z]+)">([^<]+)</g)].map(m => [m[1], m[2]]);
    assert.deepEqual(links.slice(2), lang === 'en'
      ? [['contact', 'Contact Us'], ['questions', 'Questions']]
      : [['contact', 'Contáctenos'], ['questions', 'Preguntas']]);
  });

  test(`${lang}: the elements styled black exist on the page`, () => {
    for (const markup of ['class="hero-headline-card"', '<figcaption><strong>Ivan M. Lopez</strong>', 'class="everyday-intro"', 'id="request-title"', 'id="faq-title"', 'class="review-stars"']) assert.ok(html.includes(markup), markup);
  });
}

test('black text and filled yellow stars are the last matching rules (BugSmash #76, #78, #80, #82-#85)', () => {
  const black = review.match(/([^\n]*)\{color:#141414\}/)[1];
  for (const selector of ['.header .nav .section-link', '.hero-headline-card h1', '.advisor-portrait figcaption', '.everyday-intro h2', '.request-prototype>h2', '.faq-section>h2']) assert.ok(black.includes(selector), selector);
  assert.match(review, /\.review-stars\{color:#f5b400\}/);
  assert.match(review, /\.review-stars svg\{fill:currentColor\}/);
});
