const { after, before, test } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs/promises');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { server } = require('../server');

let baseUrl;
let siblingDirectory;

before(async () => {
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const address = server.address();
  baseUrl = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  if (server.listening) await new Promise((resolve) => server.close(resolve));
  if (siblingDirectory) await fs.rm(siblingDirectory, { recursive: true, force: true });
});

function request(pathname, method = 'GET') {
  return new Promise((resolve, reject) => {
    const url = new URL(pathname, baseUrl);
    const req = http.request(url, { method }, (res) => {
      const chunks = [];
      res.on('data', (chunk) => chunks.push(chunk));
      res.on('end', () => {
        resolve({
          status: res.statusCode,
          headers: res.headers,
          body: Buffer.concat(chunks).toString('utf8')
        });
      });
    });
    req.on('error', reject);
    req.end();
  });
}

test('serves the app with a hash-based CSP and security headers', async () => {
  const response = await request('/');
  assert.equal(response.status, 200);
  assert.match(response.headers['content-type'], /^text\/html/);
  assert.match(response.headers['content-security-policy'], /script-src 'self' 'sha256-/);
  assert.equal(response.headers['x-content-type-options'], 'nosniff');
  assert.equal(response.headers['x-frame-options'], 'DENY');
  assert.match(response.body, /Toroidal-Spiral Periodic Table/);
});

test('static HTML CSP hash matches the current inline app script', async () => {
  const html = await fs.readFile(path.join(__dirname, '..', 'index.html'), 'utf8');
  const opening = html.indexOf('<script>');
  const closing = html.indexOf('</script>', opening + 8);
  assert.ok(opening >= 0 && closing > opening, 'expected the inline app script');
  const source = html.slice(opening + 8, closing);
  const hash = crypto.createHash('sha256').update(source).digest('base64');
  assert.ok(html.includes(`'sha256-${hash}'`), 'update the CSP hash when app script content changes');
});

test('serves the bundled sky texture as WebP', async () => {
  const response = await request('/assets/kloofendal_48d_partly_cloudy_puresky_8k.webp');
  assert.equal(response.status, 200);
  assert.equal(response.headers['content-type'], 'image/webp');
  assert.ok(Number(response.headers['content-length']) < 1_000_000);
});

test('returns 404 for missing files instead of the app shell', async () => {
  const response = await request('/assets/not-found.js');
  assert.equal(response.status, 404);
  assert.equal(response.body.trim(), 'Not Found');
});

test('rejects sibling-prefix path traversal', async () => {
  const siblingName = `${path.basename(path.resolve(__dirname, '..'))}-test-${process.pid}`;
  siblingDirectory = path.join(path.dirname(path.resolve(__dirname, '..')), siblingName);
  await fs.mkdir(siblingDirectory, { recursive: true });
  await fs.writeFile(path.join(siblingDirectory, 'private.txt'), 'must-not-leak');

  const response = await request(`/%2e%2e%2f${siblingName}/private.txt`);
  assert.equal(response.status, 403);
  assert.doesNotMatch(response.body, /must-not-leak/);
});

test('rejects unsupported methods', async () => {
  const response = await request('/', 'POST');
  assert.equal(response.status, 405);
  assert.equal(response.headers.allow, 'GET, HEAD');
});


test('serves every runtime asset and selected public docs', async () => {
  const assets = ['favicon.svg', 'og-preview.jpg', 'robots.txt', 'assets/three.min.js',
    'assets/fonts.css', ...Array.from({ length: 8 }, (_, i) => `assets/fonts/font_${i}.ttf`),
    'assets/kloofendal_48d_partly_cloudy_puresky_4k.webp',
    'assets/kloofendal_48d_partly_cloudy_puresky_8k.webp',
    'docs/media/screenshots/11-unified-118.png', 'docs/media/gifs/01-visual-tour.gif'];
  for (const asset of assets) {
    const response = await request('/' + asset, 'HEAD');
    assert.equal(response.status, 200, asset);
    assert.ok(Number(response.headers['content-length']) > 0, asset);
  }
});

test('rejects checkout metadata, source and untracked config inside allowed folders', async () => {
  const root = path.resolve(__dirname, '..');
  const probe = path.join(root, 'assets', `private-test-${process.pid}.txt`);
  await fs.writeFile(probe, 'must-not-leak', { flag: 'wx' });
  try {
    for (const url of ['/.git/HEAD', '/%2egit/config', '/server.js', '/test/server.test.js', '/.env',
      '/assets/' + path.basename(probe)]) {
      const response = await request(url);
      assert.equal(response.status, 404, url);
      assert.doesNotMatch(response.body, /must-not-leak/);
    }
  } finally {
    await fs.unlink(probe);
  }
});
