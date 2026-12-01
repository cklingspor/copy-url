# Copy URL

A tiny Chrome extension that copies the current tab's URL with a keyboard shortcut.

## Install

1. Open `chrome://extensions`.
2. Enable **Developer mode**.
3. Click **Load unpacked** and select this folder.

## Use

Press **Ctrl+Shift+C** (Windows/Linux) or **Command+Shift+C** (macOS).

A small toast confirms the URL was copied. Chrome blocks extensions on `chrome://` pages and the Chrome Web Store, so the shortcut does nothing there.

Chrome may reserve **Command+Shift+C** for DevTools. Rebind the shortcut at `chrome://extensions/shortcuts`.

## Permissions

- `activeTab`: read the current tab's URL after you press the shortcut.
- `scripting`: copy the URL and show the toast on that tab.
- `clipboardWrite`: write the URL to your clipboard.

No analytics, network requests, storage, or data collection.
