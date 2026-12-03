const { DEFAULT_URLS, DEFAULT_SHORTCUT, formatShortcut } = GrafanaPanelShare;
const field = document.getElementById('urls');
const shortcutField = document.getElementById('shortcut');
const formatField = document.getElementById('format');
const status = document.getElementById('status');
let shortcut = DEFAULT_SHORTCUT;

const defaults = { grafanaUrls: DEFAULT_URLS, shortcut: DEFAULT_SHORTCUT, linkFormat: 'plain' };
chrome.storage.sync.get(defaults).then((cfg) => {
  formatField.value = cfg.linkFormat;
  field.value = cfg.grafanaUrls.join('\n');
  shortcut = cfg.shortcut;
  shortcutField.value = formatShortcut(shortcut);
});

shortcutField.addEventListener('keydown', (e) => {
  if (e.key === 'Tab') return;
  e.preventDefault();
  // Wait for a real key
  if (['Alt', 'Shift', 'Control', 'Meta'].includes(e.key)) return;
  shortcut = {
    code: e.code,
    altKey: e.altKey,
    shiftKey: e.shiftKey,
    ctrlKey: e.ctrlKey,
    metaKey: e.metaKey,
  };
  shortcutField.value = formatShortcut(shortcut);
});

document.getElementById('save').addEventListener('click', async () => {
  const lines = field.value.split('\n').map((l) => l.trim()).filter(Boolean);
  const origins = [];
  for (const line of lines) {
    try {
      origins.push(new URL(line).origin);
    } catch {
      status.textContent = `Invalid URL: ${line}`;
      return;
    }
  }
  await chrome.storage.sync.set({ grafanaUrls: origins, shortcut, linkFormat: formatField.value });
  field.value = origins.join('\n');
  status.textContent = 'Saved. Reload the Grafana tabs.';
});
