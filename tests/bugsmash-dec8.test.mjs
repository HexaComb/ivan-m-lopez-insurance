import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { page } from '../scripts/build.mjs';

const css = await readFile(new URL('../public/styles.css', import.meta.url), 'utf8');
const review = css.slice(css.indexOf('/* BugSmash Dec 8 review'));

for (const lang of ['en', 'es']) {
  const en = lang === 'en';
  const html = page(lang);

  test(`${lang}: topbar uses Yami's wording with icons (BugSmash #75)`, () => {
    const topbar = html.match(/<div class="topbar">[\s\S]*?<\/div><\/div>/)[0];
    assert.ok(topbar.includes(en ? 'Assistance in English & Spanish' : 'Atención en inglés y español'));
    assert.ok(topbar.includes(en ? 'Mon–Fri | 9 AM–5 PM' : 'Lun–Vie | 9 a. m.–5 p. m.'));
    assert.equal((topbar.match(/<svg [^>]*aria-hidden="true"/g) || []).length, 2);
    assert.ok(html.includes(en ? 'Monday–Friday, 9 am–5 pm' : 'Lunes a viernes, 9 a. m.–5 p. m.'), 'contact hours unchanged');
  });

  test(`${lang}: header and mobile bar show an English | Español switch (BugSmash #72)`, () => {
    const switches = html.match(/<div class="lang lang-switch" role="group"[\s\S]*?<\/span><\/div>/g);
    assert.equal(switches.length, 2);
    for (const s of switches) {
      assert.ok(s.indexOf('>English<') < s.indexOf('>Español<'));
      assert.equal((s.match(/aria-current="true"/g) || []).length, 1);
      assert.ok(s.includes(`aria-current="true" lang="${lang}">${en ? 'English' : 'Español'}</span>`));
      assert.ok(s.includes(en ? 'href="/es/" lang="es" hreflang="es">Español</a>' : 'href="/" lang="en" hreflang="en">English</a>'));
    }
  });

  test(`${lang}: footer has the Follow Along and review panels in Yami's order (BugSmash #71)`, () => {
    const follow = html.match(/<section class="follow-along" id="social"[\s\S]*?<\/section>/)[0];
    for (const text of en
      ? ['Follow Along With Ivan', 'Stay up to date with insurance news and what’s happening in our office.', 'We Value Your Feedback', 'Have you worked with Ivan? We’d love to hear about your experience.', 'Leave Ivan a Review']
      : ['Siga a Ivan', 'Manténgase al día con noticias de seguros y lo que sucede en nuestra oficina.', 'Valoramos su opinión', '¿Ha trabajado con Ivan? Nos encantaría conocer su experiencia.', 'Deje una reseña para Ivan'])
      assert.ok(follow.includes(text), text);
    const order = ['>Linktree<', '>Facebook<', '>Instagram<', '>X<', '>LinkedIn<'].map(x => follow.indexOf(x));
    assert.ok(order.every((x, i) => x >= 0 && (!i || x > order[i - 1])));
    assert.match(follow, /<a class="review-button" href="https:\/\/medicarebrokerdirectory\.com\/review\/ivan-lopez">/);
    assert.match(follow, /<span class="review-stars" aria-hidden="true">/);
    assert.ok(html.indexOf('id="social"') < html.indexOf('class="agency-logo"'));
  });
}

test('review CSS: centred menu, even trust strip, wider hero, bio level with the photo', () => {
  assert.match(review, /\.site-header-shell \.header\{display:grid;grid-template-columns:auto minmax\(0,1fr\) auto/);
  assert.match(review, /\.site-header-shell \.header>\.menu-panel\{display:contents\}/);
  assert.match(review, /\.site-header-shell \.menu-panel>\.lang\{grid-column:3;justify-self:end\}/);
  assert.match(review, /\.hero-band\+\.trust \.wrap\{display:grid;grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/);
  assert.match(review, /\.hero-band \.senior-hero\{column-gap:clamp\(60px,8vw,150px\)\}/);
  assert.match(review, /#about \.about-layout>\.about-profile\{display:contents\}/);
  assert.match(review, /#about \.about-biography\{grid-column:2;grid-row:2\}/);
  assert.match(review, /\.lang-option\[aria-current\]\{background:var\(--ink\);color:#fff\}/);
});
