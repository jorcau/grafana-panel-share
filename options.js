const formatField = document.getElementById('format');
const status = document.getElementById('status');

chrome.storage.sync.get({ linkFormat: 'plain' }).then((cfg) => {
  formatField.value = cfg.linkFormat;
});

document.getElementById('save').addEventListener('click', async () => {
  await chrome.storage.sync.set({ linkFormat: formatField.value });
  status.textContent = 'Saved';
});
