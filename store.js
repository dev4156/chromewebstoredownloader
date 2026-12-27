// Adds a "Download .crx" button to extension pages in the store.
const BUTTON_ID = 'crx-download-button';
const LABEL = 'Download .crx';

// When the extension is reloaded or turned off, this script stays in the page but loses its connection.
function isCutOff() {
  return !chrome.runtime?.id;
}

// The store navigates without reloading, and old headings can stay in the page hidden.
function findTitle() {
  return [...document.querySelectorAll('main h1')].find((h1) => h1.getClientRects().length);
}

function extensionName() {
  const parts = [...(findTitle()?.childNodes ?? [])].filter((node) => node.id !== BUTTON_ID);
  return parts.map((node) => node.textContent).join('');
}

function createButton() {
  const button = document.createElement('button');
  button.id = BUTTON_ID;
  button.type = 'button';
  button.textContent = LABEL;
  button.addEventListener('click', async () => {
    if (isCutOff()) {
      button.textContent = 'Reload the page';
      return;
    }
    let error;
    try {
      ({ error } = await chrome.runtime.sendMessage({
        crxId: extractId(location.href),
        name: extensionName(),
      }));
    } catch (failure) {
      error = failure.message;
    }
    button.textContent = error ? 'Download failed' : LABEL;
    button.title = error ?? '';
  });
  return button;
}

function placeButton() {
  if (isCutOff()) return observer.disconnect();
  const current = document.getElementById(BUTTON_ID);
  const title = findTitle();
  const header = title?.closest('section');

  if (!extractId(location.href) || !title) return current?.remove();
  if (current && (header ?? title).contains(current)) return;
  current?.remove();

  // Store class names change, so find the inactive install button by its state.
  const button = createButton();
  const install = header?.querySelector('button:disabled');
  if (install) install.parentElement.before(button);
  else title.append(button);
}

let scheduled = false;
const observer = new MutationObserver(() => {
  if (scheduled) return;
  scheduled = true;
  setTimeout(() => { scheduled = false; placeButton(); }, 150);
});

// A copy of this script from before a reload may have left its button here.
document.getElementById(BUTTON_ID)?.remove();
observer.observe(document.body, { childList: true, subtree: true });
placeButton();
