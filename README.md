# Panel Share for Grafana

Chrome extension: hover a Grafana panel, press `Alt+C` (`Option+C` on macOS), paste in Slack.

One press copies a screenshot of the panel together with its short link, Slack pastes both.

<img src="store/screenshot-1280x800.jpg" alt="Panel copied from a Grafana dashboard" width="400"> <img src="store/screenshot-slack-1280x800.jpg" alt="Result pasted in Slack" width="400">

The link is created through the Grafana short URL API, opens the panel in view mode and freezes the time range.

## Install

1. Download the zip of the [latest release](https://github.com/jorcau/grafana-panel-share/releases/latest) and unzip it
2. Open `chrome://extensions` and enable Developer mode
3. Load unpacked, select the unzipped folder

## Configuration

No setup needed: there is no Grafana URL to configure, it works on any Grafana instance.

- Shortcut: `chrome://extensions/shortcuts`
- Link format: extension options. `[Title](link)` renders as a titled link when the Slack
  preference "Format messages with markup" is enabled.

## Permissions

No host permission. The shortcut grants temporary access to the current tab (`activeTab`),
used to read the hovered panel and capture the visible tab. Nothing leaves the browser except
the short URL request sent to the Grafana instance being viewed.

## Development

    make test   # unit tests
    make zip    # Chrome Web Store package in dist/

## Release

Bump `version` in `manifest.json`, commit, then push a matching tag:

    git tag v0.2.0 && git push origin v0.2.0

The release workflow runs the tests, builds the zip and publishes a GitHub release with it.
