importScripts('crx.js');

chrome.action.onClicked.addListener(() => chrome.tabs.create({ url: 'index.html' }));

// Store tabs that are already open keep a cut-off copy of the script after an update, so give them a new one.
chrome.runtime.onInstalled.addListener(async () => {
  const [{ matches, js, css }] = chrome.runtime.getManifest().content_scripts;
  for (const { id: tabId } of await chrome.tabs.query({ url: matches })) {
    try {
      await chrome.scripting.insertCSS({ target: { tabId }, files: css });
      await chrome.scripting.executeScript({ target: { tabId }, files: js });
    } catch (error) {
      console.warn('Could not update an open store tab:', error.message);
    }
  }
});

// Extension names by download address, for naming the files.
const names = new Map();

// The version is only known once Google has answered, so the file is named here and not in download().
chrome.downloads.onDeterminingFilename.addListener(({ byExtensionId, url, filename }, suggest) => {
  if (byExtensionId !== chrome.runtime.id || !names.has(url)) return;
  suggest({ filename: fileName(names.get(url), filename) });
});

// Both the store page button and the extension's own page download through here.
// saveAs opens the Save As dialog, so the browser does not try to install the file.
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  const id = extractId(String(request?.crxId));
  if (!id) return;
  const url = downloadUrl(id);
  names.set(url, String(request.name ?? ''));
  chrome.downloads.download({ url, saveAs: true }).then(
    () => sendResponse({}),
    (error) => sendResponse(/cancel/i.test(error.message) ? {} : { error: error.message })
  );
  return true;
});
