// The shortcut grants activeTab, which allows both the injection and the capture
// without any host permission.
chrome.commands.onCommand.addListener(async (command, tab) => {
  if (command !== 'share-panel' || !tab?.id) return;
  try {
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ['lib.js', 'content.js'],
    });
    await chrome.tabs.sendMessage(tab.id, { type: 'share' });
  } catch {
    // Pages where extensions cannot run (chrome://, web store)
  }
});

chrome.action.onClicked.addListener(() => chrome.runtime.openOptionsPage());

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type !== 'capture') return;
  capture(sender.tab.windowId, msg.rect, msg.viewportWidth).then(
    (dataUrl) => sendResponse({ dataUrl }),
    (e) => sendResponse({ error: String(e.message || e) })
  );
  return true;
});

async function capture(windowId, rect, viewportWidth) {
  const shot = await chrome.tabs.captureVisibleTab(windowId, { format: 'png' });
  const bitmap = await createImageBitmap(await (await fetch(shot)).blob());
  // Covers both devicePixelRatio and browser zoom
  const scale = bitmap.width / viewportWidth;
  const w = Math.round(rect.width * scale);
  const h = Math.round(rect.height * scale);
  const canvas = new OffscreenCanvas(w, h);
  canvas
    .getContext('2d')
    .drawImage(bitmap, Math.round(rect.x * scale), Math.round(rect.y * scale), w, h, 0, 0, w, h);
  const bytes = new Uint8Array(await (await canvas.convertToBlob({ type: 'image/png' })).arrayBuffer());
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return `data:image/png;base64,${btoa(binary)}`;
}
