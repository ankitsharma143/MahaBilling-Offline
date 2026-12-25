const fs = require('fs');
const path = require('path');

// GitHub Actions se automatic repo aur release version pick karega
const repo = (process.env.GITHUB_REPOSITORY || '').trim();
let version = (process.env.APP_VERSION || process.env.GITHUB_REF_NAME || '').trim();

if (!version && fs.existsSync('package.json')) {
  try {
    version = JSON.parse(fs.readFileSync('package.json', 'utf8')).version || '';
  } catch {}
}
version = version.replace(/^v/i, '') || '1.0.0';

const candidates = [
  'MahaBilling.html',
  'index.html',
  path.join('www', 'index.html'),
  path.join('public', 'index.html'),
];

let updated = 0;

for (const file of candidates) {
  if (!fs.existsSync(file)) continue;
  let html = fs.readFileSync(file, 'utf8');

  // 1. Installed version update karein
  html = html.replace(
    /window\.MAHABILLING_VERSION\s*=\s*['"][^'"]*['"]/,
    `window.MAHABILLING_VERSION = '${version}'`
  );
  html = html.replace(
    /(id="mbCurVerLbl">)v[^<]+(<\/b>)/,
    `$1v${version}$2`
  );
  html = html.replace(
    /MahaBilling v[0-9]+\.[0-9]+\.[0-9]+/g,
    `MahaBilling v${version}`
  );

  // 2. Default GitHub repo auto-set karein (taaki user ko manually type na karna pade)
  if (repo) {
    html = html.replace(
      /localStorage\.getItem\(K_REPO\)\|\|['"][^'"]*['"]/,
      `localStorage.getItem(K_REPO)||'${repo}'`
    );
  }

  fs.writeFileSync(file, html, 'utf8');
  console.log(`Updated ${file} -> v${version} (${repo || 'no-repo'})`);
  updated++;
}

if (!updated) {
  console.log('Warning: No HTML file found to inject release meta, skipping.');
}
