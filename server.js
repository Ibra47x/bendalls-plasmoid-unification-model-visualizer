const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const ROOT = fs.realpathSync(__dirname);

// Do not serve the checkout itself: Git metadata, configuration and untracked
// files are not public application assets.
const PUBLIC_FILES = new Set([
  'index.html', 'favicon.svg', 'og-preview.jpg', 'robots.txt',
  'README.md', 'LICENSE', 'LICENSE-SCOPE.md', 'SCIENTIFIC_ATTRIBUTION.md',
  'THIRD_PARTY_LICENSES.md', 'CONTRIBUTING.md', 'SECURITY.md',
  'assets/three.min.js', 'assets/THREE-LICENSE.txt',
  'assets/fonts.css', 'assets/fonts/OFL.txt',
  ...Array.from({ length: 8 }, (_, i) => `assets/fonts/font_${i}.ttf`),
  'assets/kloofendal_48d_partly_cloudy_puresky_4k.webp',
  'assets/kloofendal_48d_partly_cloudy_puresky_8k.webp',
  'docs/media/README.md', 'docs/visual-tour.md',
  'docs/media/gifs/01-visual-tour.gif',
  'docs/media/gifs/02-interactive-controls.gif',
  'docs/media/gifs/03-element-and-data-explorer.gif',
  'docs/media/gifs/04-plasma-burst.gif',
  'docs/media/screenshots/01-torus-matrix.png',
  'docs/media/screenshots/02-345-geometry.png',
  'docs/media/screenshots/03-russell-wavefield.png',
  'docs/media/screenshots/04-thunderstorm-evo.png',
  'docs/media/screenshots/05-controls.png',
  'docs/media/screenshots/06-element-details.png',
  'docs/media/screenshots/07-element-focus.png',
  'docs/media/screenshots/08-pum-theorem.png',
  'docs/media/screenshots/09-engine-specs.png',
  'docs/media/screenshots/09-mobile.jpg',
  'docs/media/screenshots/10-element-search.png',
  'docs/media/screenshots/11-unified-118.png',
  'docs/media/screenshots/12-search-any-element.png',
  'docs/media/screenshots/13-unified-monograph.png',
  'docs/media/screenshots/desktop-hero.png',
]);


const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.pdf': 'application/pdf',
  '.md': 'text/markdown; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8'
};

function createContentSecurityPolicy(html) {
  const inlineScripts = [...html.matchAll(/<script\b(?![^>]*\bsrc\s*=)[^>]*>([\s\S]*?)<\/script>/gi)]
    .map((match) => match[1])
    .filter((script) => script.trim());
  const scriptHashes = inlineScripts
    .map((script) => `'sha256-${crypto.createHash('sha256').update(script).digest('base64')}'`)
    .join(' ');

  return [
    "default-src 'self'",
    `script-src 'self' ${scriptHashes}`.trim(),
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'"
  ].join('; ');
}

const indexPath = path.join(ROOT, 'index.html');
const CONTENT_SECURITY_POLICY = createContentSecurityPolicy(fs.readFileSync(indexPath, 'utf8'));

function securityHeaders() {
  return {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'no-referrer',
    'Permissions-Policy': 'camera=(), geolocation=(), microphone=()',
    'Content-Security-Policy': CONTENT_SECURITY_POLICY
  };
}

function sendError(res, statusCode, message, extraHeaders = {}) {
  const body = `${message}\n`;
  res.writeHead(statusCode, {
    ...securityHeaders(),
    'Content-Type': 'text/plain; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': Buffer.byteLength(body),
    ...extraHeaders
  });
  if (res.req.method === 'HEAD') res.end();
  else res.end(body);
}

const server = http.createServer(async (req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    sendError(res, 405, 'Method Not Allowed', { Allow: 'GET, HEAD' });
    return;
  }

  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url || '/', 'http://localhost').pathname);
  } catch {
    sendError(res, 400, 'Bad Request');
    return;
  }

  if (pathname.includes('\0') || pathname.includes('\\')) {
    sendError(res, 400, 'Bad Request');
    return;
  }
  if (pathname === '/') pathname = '/index.html';

  const candidatePath = path.resolve(ROOT, `.${pathname}`);
  const relativePath = path.relative(ROOT, candidatePath);
  if (relativePath === '..' || relativePath.startsWith(`..${path.sep}`) || path.isAbsolute(relativePath)) {
    sendError(res, 403, 'Forbidden');
    return;
  }

  if (!PUBLIC_FILES.has(relativePath.split(path.sep).join('/'))) {
    sendError(res, 404, 'Not Found');
    return;
  }

  try {
    const realPath = await fs.promises.realpath(candidatePath);
    const realRelativePath = path.relative(ROOT, realPath);
    if (realRelativePath === '..' || realRelativePath.startsWith(`..${path.sep}`) || path.isAbsolute(realRelativePath)) {
      sendError(res, 403, 'Forbidden');
      return;
    }

    if (realRelativePath !== relativePath) {
      sendError(res, 403, 'Forbidden');
      return;
    }

    const stats = await fs.promises.stat(realPath);
    if (!stats.isFile()) {
      sendError(res, 404, 'Not Found');
      return;
    }

    const data = await fs.promises.readFile(realPath);
    const ext = path.extname(realPath).toLowerCase();
    const headers = {
      ...securityHeaders(),
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Content-Length': data.length,
      'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=86400'
    };
    res.writeHead(200, headers);
    if (req.method === 'HEAD') res.end();
    else res.end(data);
  } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'ENOTDIR') {
      sendError(res, 404, 'Not Found');
      return;
    }
    console.error('Static file request failed:', error.message);
    sendError(res, 500, 'Internal Server Error');
  }
});

if (require.main === module) {
  server.listen(PORT, HOST, () => {
    console.log(`Malcolm Bendall’s PUM Visualizer live at http://${HOST}:${PORT}`);
  });
}

module.exports = { server };
