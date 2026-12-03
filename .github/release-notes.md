Hover a Grafana panel, press one shortcut, paste the screenshot and its short link in Slack.

<img src="https://raw.githubusercontent.com/jorcau/grafana-panel-share/main/store/screenshot-1280x800.jpg" alt="Panel copied from a Grafana dashboard" width="400"> <img src="https://raw.githubusercontent.com/jorcau/grafana-panel-share/main/store/screenshot-slack-1280x800.jpg" alt="Result pasted in Slack" width="400">

## Install on Chrome

1. Download `panel-share-chrome-*.zip` below and unzip it
2. Open `chrome://extensions` and enable **Developer mode**
3. Click **Load unpacked** and select the unzipped folder

Keep the unzipped folder in place: Chrome loads the extension from it. To update, replace the
folder content with the new zip and click the reload icon of the extension.

## Install on Firefox (127 or later)

1. Download `panel-share-firefox-*.zip` below
2. Open `about:debugging#/runtime/this-firefox`
3. Click **Load Temporary Add-on** and select the zip

A temporary add-on is removed when Firefox restarts.

## Use

Hover a Grafana panel, press `Alt+C` (`Option+C` on macOS), paste in Slack.

No setup needed: there is no Grafana URL to configure, it works on any Grafana instance.
The shortcut can be changed in `chrome://extensions/shortcuts`, or in Firefox from `about:addons`,
gear icon, **Manage Extension Shortcuts**.
