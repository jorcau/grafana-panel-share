const test = require('node:test');
const assert = require('node:assert');
const { toFirefox } = require('../scripts/firefox-manifest.js');
const manifest = require('../manifest.json');

test('derives the firefox manifest', () => {
  const firefox = toFirefox(manifest);
  assert.deepEqual(firefox.background, { scripts: ['background.js'] });
  assert.ok(firefox.browser_specific_settings.gecko.id);
  assert.equal(firefox.version, manifest.version);
  assert.deepEqual(firefox.permissions, manifest.permissions);
  assert.equal(manifest.browser_specific_settings, undefined);
});
