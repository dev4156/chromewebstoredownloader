// An extension ID is exactly 32 letters from a to p. Handles both the new and the old store address.
function extractId(text) {
  const value = text.trim();
  if (/^[a-p]{32}$/i.test(value)) return value.toLowerCase();
  const match = value.match(
    /(?:chromewebstore\.google\.com|chrome\.google\.com\/webstore)\/[^\s?#]*?\/([a-p]{32})(?=[\/?#\s]|$)/i
  );
  return match ? match[1].toLowerCase() : null;
}

// The oversized prodversion makes Google return the file whatever the browser version is.
function downloadUrl(id) {
  return 'https://clients2.google.com/service/update2/crx?response=redirect' +
    '&prodversion=9999.0.0.0&acceptformat=crx2,crx3&x=id%3D' + id + '%26uc';
}

// Builds "Name 1.2.3.crx". Google's own name looks like ID_1_2_3_0.crx, padded with zeros to four numbers.
function fileName(name, googleName) {
  const clean = name
    .replace(/["~*\/:<>?\\|\p{Cc}\p{Cf}]/gu, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^[ .]+|[ .]+$/g, '');
  if (!clean) return googleName;
  const version = googleName.match(/_(\d+(?:_\d+)*)\.crx$/i)?.[1]
    .replace(/^(\d+_\d+_\d+)_0$/, '$1')
    .replaceAll('_', '.');
  const short = [...clean].slice(0, 100).join('').trimEnd();
  return (version ? short + ' ' + version : short) + '.crx';
}
