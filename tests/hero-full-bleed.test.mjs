import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { page } from '../scripts/build.mjs';

test('both language heroes use a full-width surface around centered content', () => {
  for (const lang of ['en', 'es']) {
    const html = page(lang);
    assert.match(html, /<section class="hero-band" aria-labelledby="hero-title"><div class="wrap hero senior-hero">/);
    assert.match(html, /<\/figcaption><div class="directory-badges"[\s\S]*?<\/div><\/figure><\/div><\/section>/);
    assert.ok(!html.includes('<video'));
    assert.match(html, /<fieldset disabled/);
  }
});
test('hero surface removes the inset card without viewport-width overflow hacks', async () => {
  const css = await readFile(new URL('../public/styles.css', import.meta.url), 'utf8');
  const rules = css.slice(css.indexOf('/* Full-bleed hero surface;'));
  assert.match(rules, /\.hero-band\{width:100%;background:var\(--hero-beige\)\}/);
  assert.match(rules, /border:0;border-radius:0;margin-block:0/);
  assert.ok(!rules.includes('100vw'));
  assert.equal((rules.match(/\.hero-band\{[^}]*background:[^}]*\}/g) || []).filter(rule => !rule.includes('background:white')).length, 1);
  assert.doesNotMatch(rules, /\.hero-headline-card\{[^}]*background:/);
  assert.match(rules, /\.hero-band \+ \.trust\{background:#fff\}/);
});

for(const lang of ['en','es'])test(`${lang}: hero offers consultation preview and one inline call-or-text prompt`,()=>{
 const html=page(lang), hero=html.match(/<section class="hero-band"[\s\S]*?<\/section>/)[0];
 assert.match(hero,/<a href="tel:\+19256846712">/);
 assert.match(hero,/<a href="sms:\+19256846712">/);
 assert.match(hero,/<a class="button" href="#request-preview">/);
 assert.match(hero,/684-6712/);
 assert.doesNotMatch(hero,/6345702|button secondary/);
 assert.match(html,/<meta name="robots" content="noindex,nofollow">/);
});
