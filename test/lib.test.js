const test = require('node:test');
const assert = require('node:assert');
const { formatShareText, resolveTime, buildSharePath, isAllowedOrigin, matchesShortcut, formatShortcut, DEFAULT_SHORTCUT } = require('../lib.js');

const now = new Date(2026, 11, 3, 14, 30, 45, 500);

test('resolves relative offsets', () => {
  assert.equal(resolveTime('now', false, now), now.getTime());
  assert.equal(resolveTime('now-6h', false, now), now.getTime() - 6 * 36e5);
  assert.equal(resolveTime('now+5m', false, now), now.getTime() + 5 * 6e4);
});

test('rounds to unit boundaries', () => {
  assert.equal(resolveTime('now/d', false, now), new Date(2026, 11, 3).getTime());
  assert.equal(resolveTime('now/d', true, now), new Date(2026, 11, 4).getTime() - 1);
  assert.equal(resolveTime('now-1d/d', false, now), new Date(2026, 11, 2).getTime());
  assert.equal(resolveTime('now/M', true, now), new Date(2027, 0, 1).getTime() - 1);
});

test('keeps absolute and unknown values', () => {
  assert.equal(resolveTime('1700000000000', false, now), 1700000000000);
  assert.equal(resolveTime('now/w', false, now), null);
  assert.equal(resolveTime('2026-12-01T00:00:00Z', false, now), null);
});

test('builds a frozen panel path', () => {
  const { base, path } = buildSharePath(
    '/d/abc/my-dash',
    '?orgId=1&from=now-1h&to=now&var-env=prod&editPanel=3',
    'panel-4',
    now
  );
  assert.equal(base, '');
  assert.equal(
    path,
    `d/abc/my-dash?orgId=1&from=${now.getTime() - 36e5}&to=${now.getTime()}&var-env=prod&viewPanel=panel-4`
  );
});

test('handles a sub path and missing params', () => {
  assert.deepEqual(buildSharePath('/grafana/d/abc/my-dash', '', null, now), {
    base: '/grafana',
    path: 'd/abc/my-dash',
  });
});

test('matches configured grafana origins', () => {
  const urls = ['https://grafana.example.com/', 'not a url'];
  assert.equal(isAllowedOrigin(urls, 'https://grafana.example.com'), true);
  assert.equal(isAllowedOrigin(urls, 'https://other.grafana.net'), false);
});

test('matches and formats the shortcut', () => {
  const press = { code: 'KeyC', altKey: false, shiftKey: false, ctrlKey: false, metaKey: true };
  assert.equal(matchesShortcut(press, DEFAULT_SHORTCUT), true);
  assert.equal(matchesShortcut({ ...press, altKey: true }, DEFAULT_SHORTCUT), false);
  assert.equal(matchesShortcut({ ...press, code: 'KeyS' }, DEFAULT_SHORTCUT), false);
  assert.equal(formatShortcut(DEFAULT_SHORTCUT), 'Cmd+C');
});

test('formats the copied text', () => {
  const url = 'https://grafana.example.com/goto/abc';
  assert.equal(formatShareText(url, 'Dash / CPU', 'plain'), `Dash / CPU: ${url}`);
  assert.equal(formatShareText(url, 'Dash / CPU [5m]', 'markup'), `[Dash / CPU (5m)](${url})`);
  assert.equal(formatShareText(url, '', 'markup'), url);
});
