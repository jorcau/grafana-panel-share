(() => {
  // Injected on every shortcut press, only the first run installs the listener
  if (globalThis.__panelShareLoaded) return;
  globalThis.__panelShareLoaded = true;

  const PANEL_SELECTOR = [
    'section[data-testid^="data-testid Panel header"]',
    '.panel-container',
    '[data-viz-panel-key]',
    '[data-panelid]',
  ].join(',');

  let toastEl = null;
  let toastTimer = null;

  function toast(text, isError) {
    toastEl?.remove();
    clearTimeout(toastTimer);
    toastEl = document.createElement('div');
    toastEl.textContent = text;
    toastEl.style.cssText = `position:fixed;right:16px;bottom:16px;z-index:2147483647;
      padding:10px 14px;border-radius:6px;font:13px/1.4 system-ui,sans-serif;color:#fff;
      background:${isError ? '#c4162a' : '#1f883d'};box-shadow:0 4px 12px rgba(0,0,0,.35)`;
    document.body.appendChild(toastEl);
    toastTimer = setTimeout(() => toastEl?.remove(), 4000);
  }

  function panelKey(panel) {
    // Scenes dashboards (Grafana 11+) expose "panel-12", older ones a numeric id
    const scene = panel.closest('[data-viz-panel-key]') || panel.querySelector('[data-viz-panel-key]');
    if (scene) return scene.dataset.vizPanelKey;
    const legacy = panel.closest('[data-panelid]');
    return legacy ? legacy.dataset.panelid : null;
  }

  function shareLabel(panel) {
    const sel = '[data-testid^="data-testid Panel header"]';
    const header = panel.matches(sel) ? panel : panel.querySelector(sel) || panel.closest(sel);
    const title =
      header?.getAttribute('data-testid').replace('data-testid Panel header', '').trim() ||
      panel.querySelector('h2, .panel-title')?.textContent.trim();
    // Tab title looks like "Dashboard - Folder - Dashboards - Grafana"
    const dashboard = document.title.split(' - ')[0].trim();
    return [dashboard, title].filter(Boolean).join(' / ');
  }

  function visibleRect(el) {
    const r = el.getBoundingClientRect();
    const x = Math.max(0, r.left);
    const y = Math.max(0, r.top);
    return {
      x,
      y,
      width: Math.min(window.innerWidth, r.right) - x,
      height: Math.min(window.innerHeight, r.bottom) - y,
    };
  }

  async function shortLink(key) {
    const { base, path } = GrafanaPanelShare.buildSharePath(location.pathname, location.search, key);
    try {
      // Firefox: the page fetch keeps the page Origin header, which Grafana checks
      const pageFetch = globalThis.content?.fetch ?? fetch;
      const res = await pageFetch(`${location.origin}${base}/api/short-urls`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path }),
      });
      if (!res.ok) throw new Error(res.statusText);
      return (await res.json()).url;
    } catch {
      return `${location.origin}${base}/${path}`;
    }
  }

  async function screenshot(rect) {
    // Let the previous toast disappear from the frame before capturing
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const res = await chrome.runtime.sendMessage({
      type: 'capture',
      rect,
      viewportWidth: window.innerWidth,
    });
    if (!res || res.error) throw new Error(res?.error || 'capture failed');
    // Decoded by hand: fetch() on a data URL can be blocked by the page CSP
    const binary = atob(res.dataUrl.split(',')[1]);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return new Blob([bytes], { type: 'image/png' });
  }

  async function share(panel) {
    toastEl?.remove();
    const { linkFormat } = await chrome.storage.sync.get({ linkFormat: 'plain' });
    const label = shareLabel(panel);
    // Blobs are resolved first: Firefox does not accept promises in ClipboardItem
    const [image, url] = await Promise.all([
      screenshot(visibleRect(panel)),
      shortLink(panelKey(panel)),
    ]);
    const text = GrafanaPanelShare.formatShareText(url, label, linkFormat);
    await navigator.clipboard.write([
      new ClipboardItem({
        'image/png': image,
        // Plain text only: Slack drops the text when a text/html flavor comes with the image
        'text/plain': new Blob([text], { type: 'text/plain' }),
      }),
    ]);
    toast('Screenshot and link copied');
  }

  chrome.runtime.onMessage.addListener((msg) => {
    if (msg.type !== 'share') return;
    const hovered = [...document.querySelectorAll(':hover')].pop();
    const panel = hovered?.closest(PANEL_SELECTOR);
    if (!panel) {
      toast('Hover a Grafana panel first', true);
      return;
    }
    share(panel).catch((err) => {
      // The clipboard is only writable while the page has focus
      const hint = err.name === 'NotAllowedError' ? ' Click the page and retry.' : '';
      toast(`Panel share failed: ${err.message}.${hint}`, true);
    });
  });
})();
