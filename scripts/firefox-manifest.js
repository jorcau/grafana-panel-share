// Derives the Firefox manifest from the Chrome one.
function toFirefox(manifest) {
  return {
    ...manifest,
    // Firefox runs MV3 backgrounds as event pages, not service workers
    background: { scripts: [manifest.background.service_worker] },
    browser_specific_settings: {
      gecko: {
        id: '{de5535ce-909a-4277-b66a-34b10da8c2f9}',
        // First release with navigator.clipboard.write and ClipboardItem enabled
        strict_min_version: '127.0',
        data_collection_permissions: { required: ['none'] },
      },
    },
  };
}

module.exports = { toFirefox };

if (require.main === module) {
  const manifest = JSON.parse(require('node:fs').readFileSync(process.argv[2], 'utf8'));
  process.stdout.write(JSON.stringify(toFirefox(manifest), null, 2) + '\n');
}
