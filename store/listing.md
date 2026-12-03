# Chrome Web Store listing

## Store listing

**Name**: Panel Share for Grafana

**Summary** (132 chars max):
Copy a screenshot and a short link of the hovered Grafana panel with one shortcut, ready to paste in Slack.

**Category**: Developer Tools

**Language**: English

**Description**:

Share a Grafana graph in seconds.

Hover a panel on any Grafana dashboard, press the shortcut (Alt+C by default, Option+C on macOS), then paste in Slack: the message gets a screenshot of the panel and a short link that opens it.

- One shortcut, one paste: the image and the link are copied together.
- The link is a Grafana short URL that opens the panel in view mode, with the same variables and the time range frozen to what was on screen.
- The link is prefixed with the dashboard and panel title. An optional format produces a titled link for Slack users who enabled "Format messages with markup".
- Works with any Grafana instance you are logged in to, self-hosted or cloud. No configuration needed.
- The shortcut can be changed in chrome://extensions/shortcuts.

Privacy: the extension has no access to your browsing. It only runs on the current tab when you press the shortcut, collects nothing and has no server. The only network request is the short link creation, sent to the Grafana instance you are viewing.

This extension is an independent project, not affiliated with or endorsed by Grafana Labs.

## Privacy practices tab

**Single purpose**:
Copy a screenshot and a short link of the Grafana panel under the mouse cursor to the clipboard when the user presses the extension shortcut.

**activeTab justification**:
When the user presses the extension shortcut, the extension needs temporary access to the current tab to find the Grafana panel under the cursor and to capture the visible tab (chrome.tabs.captureVisibleTab), which is then cropped to that panel. No access happens without this explicit user action.

**scripting justification**:
Used to inject the extension's own bundled script into the current tab after the shortcut is pressed. The script locates the hovered panel, requests a short link from the Grafana instance and writes the result to the clipboard. No remote code is injected.

**storage justification**:
Stores a single user preference (the format of the copied link) with chrome.storage.sync.

**clipboardWrite justification**:
The purpose of the extension is to place the panel screenshot and its link in the clipboard so the user can paste them in a chat application.

**Remote code**: No, all code is bundled in the package.

**Data usage**: no user data is collected or transmitted. Check none of the data categories, and certify the three compliance statements.

**Privacy policy URL**: not required when no user data is collected. If the dashboard asks for one, a short page stating that nothing is collected is enough.

## Assets to provide

- Store icon: icons/icon128.png
- At least one screenshot, 1280x800 or 640x400 (for example a dashboard with the confirmation toast, and the resulting Slack message). Hide any internal data first.

## Distribution

- Visibility: Unlisted to share by link only, Public to appear in search.
