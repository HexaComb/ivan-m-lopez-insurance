import test from 'node:test';
import assert from 'node:assert/strict';
import { page } from '../scripts/build.mjs';
import { clientFaqs, serviceTopics } from '../scripts/client-feedback.mjs';

for (const lang of ['en', 'es']) {
 test(`${lang}: review changes keep original photo and safe bilingual contact routes`, () => {
   const html = page(lang);
   const hero = html.match(/<section class="hero-band"[\s\S]*?<\/section>/)[0];
   const heading = hero.match(/<h1 id="hero-title">([^]*?)<\/h1>/)[1];
   assert.equal((heading.match(/<span>/g) || []).length, 3);
   assert.match(hero, /src="\/assets\/ivan-lopez.jpg"[^>]*width="1638" height="2048"/);
   assert.match(hero, /href="sms:\+19256846712"/);
   assert.match(html, /class="section-link careers-link" href="https:\/\/ivan\.vanbergins\.com\/"/);
   assert.ok(html.indexOf('data-care-art') < html.indexOf('class="coverage-choice-hint"'));
   assert.ok(html.indexOf('class="coverage-choice-hint"') < html.indexOf('data-focus-controls'));
   assert.match(html, lang === 'en' ? /<h2 id="about-title">Hi, I'm Ivan<\/h2>/ : /<h2 id="about-title">Hola, soy Ivan<\/h2>/);
   const expected = lang === 'en' ? /Monthly premiums vary by insurer, plan and location and may also depend on your age/ : /Las primas mensuales varían según la aseguradora, el plan y el lugar donde vive, y también pueden depender de su edad/;
   assert.match(clientFaqs[lang][2][1], expected);
   assert.match(serviceTopics[lang][1].text, expected);
 });
}

test('About biography text is black and spans the full column (BugSmash #34, #35)', async () => {
  const { readFile } = await import('node:fs/promises');
  const css = await readFile(new URL('../public/styles.css', import.meta.url), 'utf8');
  assert.match(css, /\.split>\.about-biography>p:not\(\.eyebrow\):not\(\.handwritten\)\{max-width:none;color:#141414\}/);
  assert.ok(css.indexOf('.split>.about-biography>p:not(.eyebrow):not(.handwritten)') > css.indexOf('.split>div>p:not(.eyebrow)'));
});

for (const lang of ['en', 'es']) {
  test(`${lang}: hero headshot shows both directory badges with self-hosted assets`, () => {
    const hero = page(lang).match(/<section class="hero-band"[\s\S]*?<\/section>/)[0];
    const badges = hero.match(/<div class="directory-badges"[\s\S]*?<\/a><\/div>/)[0];
    assert.match(badges, /href="https:\/\/medicareagentshub\.com\/agents\/ivan-lopez\?ref=badge" target="_blank" rel="noopener"/);
    assert.match(badges, /src="\/assets\/top-rated-medicare-agent\.png"[^>]*width="180" height="156"/);
    assert.match(badges, /href="https:\/\/medicarebrokerdirectory\.com\/medicare-broker\/ivan-lopez" target="_blank" rel="noopener"/);
    assert.match(badges, /Verified Local Broker/);
    assert.doesNotMatch(badges, /style=|src="https?:/);
  });
}
