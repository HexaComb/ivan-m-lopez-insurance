import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { page } from '../scripts/build.mjs';

for (const lang of ['en', 'es']) {
  test(`${lang}: floating language shortcut opens the existing translated page`, () => {
    const html = page(lang);
    const language = lang === 'en' ? 'es' : 'en';
    const floating = html.match(/<div class="floating-language">[\s\S]*?<\/span><\/div><\/div>/)?.[0];
    assert.ok(floating);
    // BugSmash #72: "English | Español" switch; the current language is marked, the other links to its page.
    const other = `<a class="lang-option" href="${language === 'es' ? '/es/' : '/'}" lang="${language}" hreflang="${language}">${language === 'es' ? 'Español' : 'English'}</a>`;
    const current = `<span class="lang-option" aria-current="true" lang="${lang}">${lang === 'es' ? 'Español' : 'English'}</span>`;
    assert.ok(floating.includes(other) && floating.includes(current));
    assert.ok(floating.indexOf('>English<') < floating.indexOf('>Español<'));
    assert.doesNotMatch(floating, /\shidden[\s>=]|onclick|target=|role="button"/);
    const header = html.match(/<header[\s\S]*?<\/header>/)[0];
    assert.ok(header.includes(other) && header.includes(current));
    assert.ok(html.includes('<div class="site-header-shell"><header'));
    assert.ok(html.includes('</header></div><div class="floating-language">'));
  });
}

test('mobile language bar reserves normal flow space and leaves bottom controls unobstructed', async () => {
  const css = await readFile(new URL('../public/styles.css', import.meta.url), 'utf8');
  assert.ok(css.includes('.floating-language{display:none}'));
  assert.ok(css.includes('.floating-language{position:sticky;top:0'));
  assert.doesNotMatch(css, /\.floating-language\{position:fixed/);
  assert.ok(css.includes('min-height:58px'));
  assert.ok(css.includes('scroll-padding-top:90px;scroll-padding-bottom:24px'));
  assert.ok(css.includes('scroll-margin-top:90px;scroll-margin-bottom:24px'));
  assert.ok(css.includes('.site-header-shell:has(.menu-toggle[aria-expanded=true])+.floating-language{display:none}'));
  assert.ok(css.includes('.floating-language:focus-visible'));
});

test('desktop navbar stays visible while scrolling; print contains neither floating shortcut nor header', async () => {
  const css = await readFile(new URL('../public/styles.css', import.meta.url), 'utf8');
  assert.match(css, /@media\(min-width:1025px\)\{\s*\.site-header-shell\{position:sticky;top:0/);
  assert.ok(css.includes('scroll-padding-top:140px'));
  assert.ok(css.includes('@media print{.site-header-shell,.floating-language{display:none!important}body{padding-bottom:0}}'));
});
