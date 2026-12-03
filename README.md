# Panel Share for Grafana

Chrome and Firefox extension: hover a Grafana panel, press `Alt+C` (`Option+C` on macOS), paste in Slack.

One press copies a screenshot of the panel together with its short link, Slack pastes both.

<img src="store/screenshot-1280x800.jpg" alt="Panel copied from a Grafana dashboard" width="400"> <img src="store/screenshot-slack-1280x800.jpg" alt="Result pasted in Slack" width="400">

The link is created through the Grafana short URL API, opens the panel in view mode and freezes the time range.

## Install

Download the zip for your browser from the
[latest release](https://github.com/jorcau/grafana-panel-share/releases/latest).

Chrome:

1. Unzip `panel-share-chrome-*.zip`
2. Open `chrome://extensions` and enable Developer mode
3. Load unpacked, select the unzipped folder

Firefox (127 or later):

1. Open `about:debugging#/runtime/this-firefox`
2. Load Temporary Add-on, select `panel-share-firefox-*.zip`

A temporary add-on is removed when Firefox restarts. A permanent install needs a build signed
by addons.mozilla.org.

## Configuration

No setup needed: there is no Grafana URL to configure, it works on any Grafana instance.

- Shortcut: `chrome://extensions/shortcuts`, or in Firefox `about:addons`, gear icon,
  Manage Extension Shortcuts
- Link format: extension options. `[Title](link)` renders as a titled link when the Slack
  preference "Format messages with markup" is enabled.

## Permissions

No host permission. The shortcut grants temporary access to the current tab (`activeTab`),
used to read the hovered panel and capture the visible tab. Nothing leaves the browser except
the short URL request sent to the Grafana instance being viewed.

## Development

    make test   # unit tests
    make zip    # Chrome and Firefox packages in dist/

## Release

Bump `version` in `manifest.json`, commit, then push a matching tag:

    git tag v0.2.0 && git push origin v0.2.0

The release workflow runs the tests, builds the zip and publishes a GitHub release with it.

## License

[MIT](LICENSE)
