import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { page } from '../scripts/build.mjs';

for (const lang of ['en', 'es']) {
  test(`${lang}: Agent Scout links to Ivan's listing beside the other badges`, () => {
    const html = page(lang);
    const group = html.match(/<div class="directory-badges"[^>]*>(.*?)<\/div>/s)?.[1] ?? '';
    assert.match(group, /class="badge-agents-hub"/);
    assert.match(group, /class="badge-broker-directory"/);
    const alt = lang === 'en' ? 'Ivan Lopez listed on Medicare Agent Scout' : 'Ivan Lopez figura en Medicare Agent Scout';
    assert.ok(group.includes(`<a class="badge-agent-scout" href="https://medicareagentscout.com/agents/ivan-lopez-brentwood-ca?ref=badge" target="_blank" rel="noopener"><img src="/assets/medicare-agent-scout-listed.png" alt="${alt}" width="320" height="320"></a>`));
  });
}

test('the local badge PNG has the declared dimensions', () => {
  const image = readFileSync(new URL('../public/assets/medicare-agent-scout-listed.png', import.meta.url));
  assert.equal(image.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  assert.equal(image.readUInt32BE(16), 320);
  assert.equal(image.readUInt32BE(20), 320);
});
