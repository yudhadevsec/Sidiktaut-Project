# Sidiktaut Extension

Manifest V3 browser extension. Right-click a link to scan it, use the
toolbar popup to scan the current page, or let it ask before scanning a
newly opened page. Results come from the Sidiktaut backend.

## Install

Release zips are on GitHub Releases. To install from source:

1. Open `chrome://extensions`.
2. Turn on Developer mode.
3. Choose Load unpacked and select the `sidiktaut_ext` folder inside
   this folder.

## Backend endpoint

The extension calls https://yudhadevsec.pythonanywhere.com by default.
For local backend work, change the endpoint in `background.js` and
`popup.js` to http://127.0.0.1:5000 and add that origin to
`host_permissions` in `manifest.json`. Do not ship a build with localhost
permissions.

## Use

- Right-click a link and choose "Scan this link with Sidiktaut". The
  result arrives as a notification with a details button.
- Open the popup to scan the current tab or a pasted URL. The badge
  shows whether the backend is reachable.
- The page prompt can be turned off in the popup settings.

## Troubleshooting

- "Could not reach the scan server": the backend is down, expired, or
  your connection is offline. Check the backend health endpoint.
- The right-click menu is missing: reload the extension on
  `chrome://extensions`, then refresh the page.
