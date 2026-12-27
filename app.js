const HINT = 'An ID works too: the 32 letters at the end of the address.';
const ERROR = 'There is no extension ID here. Copy the address of the extension page in the store.';

const $ = (id) => document.getElementById(id);
const source = $('source'), message = $('message'), result = $('result');
const link = $('link'), download = $('download'), copy = $('copy');
let copyTimer;

function update() {
  const id = extractId(source.value);
  const failed = !id && source.value.trim() !== '';

  message.textContent = id ? '' : failed ? ERROR : HINT;
  message.classList.toggle('error', failed);
  source.setAttribute('aria-invalid', String(failed));
  result.hidden = !id;
  resetCopy();
  if (!id) return;

  const url = downloadUrl(id);
  const [before, after] = url.split(id);
  const mark = document.createElement('mark');
  mark.textContent = id;
  link.replaceChildren(before, mark, after);
  download.href = url;
}

function resetCopy() {
  clearTimeout(copyTimer);
  copy.textContent = 'Copy link';
}

function selectLink() {
  const range = document.createRange();
  range.selectNodeContents(link);
  const selection = getSelection();
  selection.removeAllRanges();
  selection.addRange(range);
}

copy.addEventListener('click', async () => {
  let copied = false;
  try {
    await navigator.clipboard.writeText(download.href);
    copied = true;
  } catch {
    selectLink();
    copied = document.execCommand('copy');
  }
  clearTimeout(copyTimer);
  copy.textContent = copied ? 'Copied' : 'Press Ctrl+C';
  copyTimer = setTimeout(resetCopy, 2000);
});

source.addEventListener('input', update);
source.addEventListener('focus', () => source.select());
$('form').addEventListener('submit', (event) => {
  event.preventDefault();
  update();
  if (!result.hidden) download.focus();
});

const showError = (text) => {
  message.textContent = text;
  message.classList.add('error');
};

// Without a name the file simply keeps the one Google gave it.
async function lookUpName(id) {
  try {
    const response = await fetch('https://chromewebstore.google.com/detail/' + id, { signal: AbortSignal.timeout(5000) });
    const page = new DOMParser().parseFromString(await response.text(), 'text/html');
    return page.querySelector('h1')?.textContent ?? '';
  } catch {
    return '';
  }
}

download.addEventListener('click', async (event) => {
  event.preventDefault();
  update();
  const crxId = extractId(source.value);
  message.textContent = 'Preparing the download…';
  const name = await lookUpName(crxId);
  message.textContent = '';
  const { error } = await chrome.runtime.sendMessage({ crxId, name });
  if (error) showError('Download failed: ' + error);
});

// Server errors arrive after the download has started.
chrome.downloads.onChanged.addListener(async ({ id, error }) => {
  if (!error?.current || error.current === 'USER_CANCELED') return;
  const [item] = await chrome.downloads.search({ id });
  if (item?.byExtensionId !== chrome.runtime.id) return;
  showError(error.current === 'SERVER_BAD_CONTENT'
    ? 'Google did not return the file. Check the link: the extension may have been removed from the store.'
    : 'Download failed: ' + error.current);
});

$('version').textContent = 'Version ' + chrome.runtime.getManifest().version;
update();
