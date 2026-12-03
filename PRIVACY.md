# Privacy Policy: Panel Share for Grafana

Last updated: 2026-12-03

Panel Share for Grafana does not collect, store, sell or share any user data.

## What the extension does

When you press the extension shortcut, it:

- reads the Grafana panel under your mouse cursor in the current tab,
- captures the visible part of that tab and crops it to the panel,
- asks the Grafana instance you are viewing to create a short link for that panel,
- writes the screenshot and the link to your clipboard.

All of this happens locally in your browser. The extension has no server, no analytics and no
third party service.

## Network requests

The only request made by the extension is the short link creation, sent to the Grafana instance
open in your tab, using your existing session. Nothing is sent to the developer or to anyone else.

## Stored data

One preference (the format of the copied link) is saved with Chrome's extension storage and may
sync with your Chrome profile. It contains no personal information.

## Permissions

- `activeTab` and `scripting`: access the current tab only when you press the shortcut.
- `clipboardWrite`: copy the screenshot and the link.
- `storage`: save the link format preference.

## Changes

Any change to this policy will be published on this page.
