(() => {
  // Alt+Shift+S. Matched on the physical key since Alt changes the character on macOS.
  const isShortcut = (e) =>
    e.altKey && e.shiftKey && !e.ctrlKey && !e.metaKey && e.code === 'KeyS';

  const PANEL_SELECTOR = [
    'section[data-testid^="data-testid Panel header"]',
    '.panel-container',
    '[data-viz-panel-key]',
    '[data-panelid]',
  ].join(',');
  const LINK_ONLY_WINDOW_MS = 15000;

  let last = null;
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
      const res = await fetch(`${base}/api/short-urls`, {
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
    if (last && last.panel === panel && Date.now() - last.at < LINK_ONLY_WINDOW_MS) {
      await navigator.clipboard.writeText(last.url);
      last = null;
      toast('Link copied');
      return;
    }
    toastEl?.remove();
    const link = shortLink(panelKey(panel));
    // Promises are passed to ClipboardItem so the write starts inside the key event,
    // while the user activation is still valid.
    await navigator.clipboard.write([
      new ClipboardItem({
        'image/png': screenshot(visibleRect(panel)),
        'text/plain': link.then((url) => new Blob([url], { type: 'text/plain' })),
      }),
    ]);
    last = { panel, url: await link, at: Date.now() };
    toast('Screenshot copied. Press again to copy the link.');
  }

  function onKeydown(e) {
    if (!isShortcut(e) || e.repeat) return;
    const hovered = [...document.querySelectorAll(':hover')].pop();
    const panel = hovered?.closest(PANEL_SELECTOR);
    if (!panel) return;
    e.preventDefault();
    e.stopPropagation();
    share(panel).catch((err) => toast(`Panel share failed: ${err.message}`, true));
  }

  const { DEFAULT_URLS, isAllowedOrigin } = GrafanaPanelShare;
  chrome.storage.sync.get({ grafanaUrls: DEFAULT_URLS }).then(({ grafanaUrls }) => {
    if (isAllowedOrigin(grafanaUrls, location.origin)) {
      window.addEventListener('keydown', onKeydown, true);
    }
  });
})();
