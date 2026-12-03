# Grafana Panel Share

Chrome extension: hover a Grafana panel, press `Alt+Shift+G`, paste in Slack.

- First press copies a screenshot of the panel (the short link is attached as plain text).
- Second press on the same panel within 15s copies the short link only.

The link is created through the Grafana short URL API, opens the panel in view mode and freezes the time range.

## Install

1. Open `chrome://extensions` and enable Developer mode
2. Load unpacked, select this folder
3. Reload the Grafana tabs that were already open

## Configuration

Grafana URLs are set in the extension options (Details, Extension options), one per line.
Default: `http://localhost:3000`.
The shortcut is set on the same page. Reload the Grafana tabs after a change.

## Tests

    node --test
