# Chrome Web Store Downloader

<img src="icons/icon128.png" width="64" height="64" alt="">

A small browser extension that saves extensions from the Chrome Web Store as `.crx` files. Made for ungoogled-chromium, where the store's own install button does not work.

Current version: **1.2.0**

## Features

- Adds a download button to every extension page in the Chrome Web Store.
- Opens the **Save As** dialog right away, so the browser saves the file instead of trying to install it. No `chrome://flags` changes needed.
- Names the file after the extension and its version, for example `uBlock Origin Lite 2026.1223.54.crx`.
- Has its own page where you can paste a store link or an extension ID.
- No dependencies, no build step, no analytics. Files come directly from Google's servers.

## Installation

1. Download or clone this repository.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and select the folder that contains `manifest.json`.

Keep the folder in place: the browser runs the extension from it. After updating the files, click the reload icon on the extension's card.

## Usage

**From the store:** open an extension page and click **Download .crx**.

**From a link:** click the extension's toolbar icon, paste a store link or a 32-letter extension ID, and click **Download .crx**.

To install a saved file, turn on **Developer mode** in `chrome://extensions` and drag the `.crx` file onto that page.

## Permissions

| Permission | Why it is needed |
| --- | --- |
| `downloads` | Save the `.crx` file and open the Save As dialog |
| `scripting` | Refresh the button in store tabs that are already open after an update |
| Access to `chromewebstore.google.com` | Show the download button on store pages and read the extension's name |

## Limitations

- Tested on ungoogled-chromium 158 for Windows.
- Google Chrome does not let extensions run on Chrome Web Store pages, so the button will not appear there.
- Extensions that have been removed from the store cannot be downloaded.

## License

[MIT](LICENSE). Downloaded extensions remain under their own licenses.

This project is not affiliated with Google.
