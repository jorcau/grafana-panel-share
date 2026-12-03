(() => {
  const MS = { s: 1e3, m: 6e4, h: 36e5 };

  function shift(d, n, unit) {
    if (MS[unit]) d.setTime(d.getTime() + n * MS[unit]);
    else if (unit === 'd') d.setDate(d.getDate() + n);
    else if (unit === 'w') d.setDate(d.getDate() + 7 * n);
    else if (unit === 'M') d.setMonth(d.getMonth() + n);
    else if (unit === 'y') d.setFullYear(d.getFullYear() + n);
  }

  function startOf(d, unit) {
    if (unit === 's') d.setMilliseconds(0);
    else if (unit === 'm') d.setSeconds(0, 0);
    else if (unit === 'h') d.setMinutes(0, 0, 0);
    else if (unit === 'd') d.setHours(0, 0, 0, 0);
    else if (unit === 'M') { d.setDate(1); d.setHours(0, 0, 0, 0); }
    else if (unit === 'y') { d.setMonth(0, 1); d.setHours(0, 0, 0, 0); }
    else return false; // week start depends on Grafana prefs, leave it relative
    return true;
  }

  // Resolves a Grafana time expression (now-6h, now/d, epoch ms) to epoch ms.
  // Returns null when it cannot be resolved, the caller keeps the raw value.
  function resolveTime(expr, roundUp, now = new Date()) {
    if (/^\d+$/.test(expr)) return Number(expr);
    if (!expr.startsWith('now')) return null;
    const d = new Date(now);
    let rest = expr.slice(3);
    while (rest) {
      const m = /^([+-]\d+|\/)([smhdwMy])/.exec(rest);
      if (!m) return null;
      rest = rest.slice(m[0].length);
      if (m[1] !== '/') {
        shift(d, Number(m[1]), m[2]);
      } else {
        if (!startOf(d, m[2])) return null;
        // "to" bounds round to the end of the unit, like Grafana does
        if (roundUp) { shift(d, 1, m[2]); d.setTime(d.getTime() - 1); }
      }
    }
    return d.getTime();
  }

  // Splits the Grafana sub path from the app route and freezes the time range,
  // so the link keeps showing what was on screen.
  function buildSharePath(pathname, search, panelKey, now = new Date()) {
    const m = pathname.match(/^(.*?)\/(d|explore|dashboard)(\/|$)/);
    const base = m ? m[1] : '';
    const params = new URLSearchParams(search);
    for (const [key, roundUp] of [['from', false], ['to', true]]) {
      const raw = params.get(key);
      const t = raw ? resolveTime(raw, roundUp, now) : null;
      if (t !== null) params.set(key, String(t));
    }
    params.delete('editPanel');
    if (panelKey) params.set('viewPanel', panelKey);
    const qs = params.toString();
    return { base, path: pathname.slice(base.length + 1) + (qs ? `?${qs}` : '') };
  }

  const DEFAULT_URLS = ['http://localhost:3000'];

  function isAllowedOrigin(urls, origin) {
    return urls.some((u) => {
      try {
        return new URL(u).origin === origin;
      } catch {
        return false;
      }
    });
  }

  // Matched on the physical key (code) since Alt changes the character on macOS
  const DEFAULT_SHORTCUT = { code: 'KeyC', altKey: false, shiftKey: false, ctrlKey: false, metaKey: true };
  const MODIFIERS = [['ctrlKey', 'Ctrl'], ['altKey', 'Alt'], ['shiftKey', 'Shift'], ['metaKey', 'Cmd']];

  function matchesShortcut(e, sc) {
    return e.code === sc.code && MODIFIERS.every(([k]) => Boolean(e[k]) === Boolean(sc[k]));
  }

  function formatShortcut(sc) {
    const key = sc.code.replace(/^(Key|Digit)/, '');
    return [...MODIFIERS.filter(([k]) => sc[k]).map(([, label]) => label), key].join('+');
  }

  // "markup" targets the Slack preference "Format messages with markup"
  function formatShareText(url, label, format) {
    if (!label) return url;
    if (format === 'markup') return `[${label.replace(/\[/g, '(').replace(/\]/g, ')')}](${url})`;
    return `${label}: ${url}`;
  }

  const api = {
    formatShareText,
    resolveTime,
    buildSharePath,
    isAllowedOrigin,
    matchesShortcut,
    formatShortcut,
    DEFAULT_URLS,
    DEFAULT_SHORTCUT,
  };
  if (typeof module !== 'undefined') module.exports = api;
  else globalThis.GrafanaPanelShare = api;
})();
