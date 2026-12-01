import fs from 'node:fs';
import crypto from 'node:crypto';

const sha = (buf) => crypto.createHash('sha256').update(buf).digest('hex').slice(0, 10);

const requiredPwaFiles = [
  'index.html',
  'cai-dat.html',
  'huong-dan.html',
  'privacy.html',
  'quan-tri.html',
  'manifest.webmanifest',
  'sw.js',
  'patch.js',
  'features.js',
  'tools.js',
  'manual-data.js'
];
for (const file of requiredPwaFiles) {
  if (!fs.existsSync(file)) {
    throw new Error(`Thiếu tệp bắt buộc cho PWA/Store: ${file}`);
  }
}

const manifest = JSON.parse(fs.readFileSync('manifest.webmanifest', 'utf8'));
for (const entry of [...(manifest.icons || []), ...(manifest.screenshots || [])]) {
  const rel = String(entry.src || '').replace(/^\/+/, '');
  if (!rel || !fs.existsSync(rel)) {
    throw new Error(`Thiếu tài nguyên khai báo trong manifest.webmanifest: ${entry.src}`);
  }
}

const patchHash = sha(fs.readFileSync('patch.js'));
const featuresHash = sha(fs.readFileSync('features.js'));
const toolsHash = sha(fs.readFileSync('tools.js'));
const manualDataHash = sha(fs.readFileSync('manual-data.js'));
const manualHtmlHash = sha(fs.readFileSync('huong-dan.html'));
const installHash = sha(fs.readFileSync('cai-dat.html'));
const privacyHash = sha(fs.readFileSync('privacy.html'));
const quanTriHash = sha(fs.readFileSync('quan-tri.html'));
const manifestHash = sha(fs.readFileSync('manifest.webmanifest'));

let html = fs.readFileSync('index.html', 'utf8');
html = html
  .replace(/src="patch\.js(?:\?v=[^"]*)?"/, `src="patch.js?v=${patchHash}"`)
  .replace(/src="features\.js(?:\?v=[^"]*)?"/, `src="features.js?v=${featuresHash}"`)
  .replace(/src="tools\.js(?:\?v=[^"]*)?"/, `src="tools.js?v=${toolsHash}"`);

const htmlForHash = html.replace(/<meta name="app-version" content="[^"]*">/, '<meta name="app-version" content="">');
const appVersion = sha(
  [htmlForHash, patchHash, featuresHash, toolsHash, manualDataHash, manualHtmlHash, installHash, privacyHash, quanTriHash, manifestHash].join(':')
);

html = html.replace(
  /<meta name="app-version" content="[^"]*">/,
  `<meta name="app-version" content="${appVersion}">`
);

const prevHtml = fs.readFileSync('index.html', 'utf8');
if (html !== prevHtml) {
  fs.writeFileSync('index.html', html, 'utf8');
}

const versionPayload = JSON.stringify({ v: appVersion }) + '\n';
const prevVersion = fs.existsSync('version.json') ? fs.readFileSync('version.json', 'utf8') : '';
if (versionPayload !== prevVersion) {
  fs.writeFileSync('version.json', versionPayload, 'utf8');
}

const prevSw = fs.readFileSync('sw.js', 'utf8');
const nextSw = prevSw.replace(/const CACHE_VER = '[^']*';/, `const CACHE_VER = '${appVersion}';`);
if (nextSw !== prevSw) {
  fs.writeFileSync('sw.js', nextSw, 'utf8');
}

console.log(
  `Build stamped: v=${appVersion} (patch=${patchHash}, features=${featuresHash}, tools=${toolsHash}, manifest=${manifestHash})`
);
