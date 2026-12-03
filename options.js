const field = document.getElementById('urls');
const status = document.getElementById('status');

chrome.storage.sync.get({ grafanaUrls: GrafanaPanelShare.DEFAULT_URLS }).then(({ grafanaUrls }) => {
  field.value = grafanaUrls.join('\n');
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
  await chrome.storage.sync.set({ grafanaUrls: origins });
  field.value = origins.join('\n');
  status.textContent = 'Saved. Reload the Grafana tabs.';
});
