const { DEFAULT_URLS, DEFAULT_SHORTCUT, formatShortcut } = GrafanaPanelShare;
const field = document.getElementById('urls');
const shortcutField = document.getElementById('shortcut');
const status = document.getElementById('status');
let shortcut = DEFAULT_SHORTCUT;

chrome.storage.sync.get({ grafanaUrls: DEFAULT_URLS, shortcut: DEFAULT_SHORTCUT }).then((cfg) => {
  field.value = cfg.grafanaUrls.join('\n');
  shortcut = cfg.shortcut;
  shortcutField.value = formatShortcut(shortcut);
});

shortcutField.addEventListener('keydown', (e) => {
  if (e.key === 'Tab') return;
  e.preventDefault();
  // Wait for a real key, and require a modifier so typing in Grafana is not hijacked
  if (['Alt', 'Shift', 'Control', 'Meta'].includes(e.key)) return;
  if (!e.altKey && !e.ctrlKey && !e.metaKey) return;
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
  await chrome.storage.sync.set({ grafanaUrls: origins, shortcut });
  field.value = origins.join('\n');
  status.textContent = 'Saved. Reload the Grafana tabs.';
});
