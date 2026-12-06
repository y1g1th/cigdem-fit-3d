/**
 * Windows -> iPhone Instant Wi-Fi Pairing Server
 * Serves dist/ on 0.0.0.0:5195 and opens a QR Code pairing card for iPhone Safari.
 * Supports `--check` for automated verification of LAN server, QR SVG, PWA manifest & icons.
 */
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { exec } from 'node:child_process';
import QRCode from 'qrcode';

const ROOT = 'C:/Users/yigit/.gemini/antigravity/scratch/cigdem-fit-3d';
const DIST_DIR = path.join(ROOT, 'dist');
const BASE_PORT = 5195;
const isCheckMode = process.argv.includes('--check');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.woff2': 'font/woff2',
};

if (!fs.existsSync(path.join(DIST_DIR, 'index.html'))) {
  console.error('dist/index.html bulunamadi. Lutfen once "npm run build" calistirin.');
  process.exit(1);
}

function getCandidateLanIps() {
  const ifaces = os.networkInterfaces();
  const candidates = [];

  for (const [name, list] of Object.entries(ifaces)) {
    if (!list) continue;
    for (const entry of list) {
      if (entry.family !== 'IPv4' || entry.internal) continue;
      const ip = entry.address;
      const lower = name.toLowerCase();
      let score = 0;

      if (ip.startsWith('192.168.')) score += 40;
      else if (ip.startsWith('10.')) score += 30;
      else if (/^172\.(1[6-9]|2\d|3[01])\./.test(ip)) score += 20;

      if (lower.includes('wi-fi') || lower.includes('wifi') || lower.includes('wlan')) score += 50;
      else if (lower.includes('ethernet')) score += 25;

      if (
        lower.includes('vethernet') ||
        lower.includes('wsl') ||
        lower.includes('hyper-v') ||
        lower.includes('virtualbox') ||
        lower.includes('vmware') ||
        lower.includes('docker') ||
        lower.includes('loopback')
      ) {
        score -= 100;
      }

      candidates.push({ name, ip, score });
    }
  }

  candidates.sort((a, b) => b.score - a.score);
  return candidates;
}

function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function renderPairingHtml(primaryUrl, allUrls, qrSvg, port) {
  const altLinks = allUrls
    .map(
      (item) =>
        `<li><code>${escapeHtml(item.url)}</code> <span class="iface">(${escapeHtml(item.name)})</span></li>`
    )
    .join('');

  return `<!doctype html>
<html lang="tr">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Çiğdem Fit 3D — iPhone Wi-Fi Eşleştirme</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0; min-height: 100vh; font-family: system-ui, -apple-system, Segoe UI, sans-serif;
      background: radial-gradient(circle at top, #271238, #0c0a14 70%);
      color: #f8fafc; display: flex; align-items: center; justify-content: center; padding: 24px;
    }
    .card {
      width: 100%; max-width: 760px; background: rgba(21, 16, 38, 0.92);
      border: 1px solid rgba(244, 63, 94, 0.28); border-radius: 24px;
      padding: 28px; box-shadow: 0 24px 60px rgba(0, 0, 0, 0.6);
      display: grid; grid-template-columns: 240px 1fr; gap: 28px; align-items: center;
    }
    @media (max-width: 680px) { .card { grid-template-columns: 1fr; text-align: center; } }
    .qr-box {
      background: #ffffff; border-radius: 18px; padding: 14px;
      box-shadow: 0 12px 30px rgba(244, 63, 94, 0.25);
    }
    .qr-box svg { display: block; width: 100%; height: auto; }
    h1 { margin: 0 0 6px; font-size: 22px; color: #fff; }
    .sub { margin: 0 0 14px; font-size: 13px; color: #fda4af; font-weight: 600; }
    .url-pill {
      display: inline-block; background: rgba(15, 23, 42, 0.85); border: 1px solid rgba(45, 212, 191, 0.45);
      color: #5eead4; font-family: ui-monospace, Consolas, monospace; font-size: 15px;
      padding: 8px 14px; border-radius: 12px; margin-bottom: 14px; word-break: break-all;
    }
    ol { margin: 0 0 14px; padding-left: 18px; font-size: 13.5px; line-height: 1.6; color: #cbd5e1; }
    li + li { margin-top: 4px; }
    .tip {
      font-size: 12px; line-height: 1.5; color: #fcd34d; background: rgba(245, 158, 11, 0.12);
      border: 1px solid rgba(245, 158, 11, 0.3); border-radius: 12px; padding: 10px 12px;
    }
    .alts { margin-top: 12px; font-size: 11.5px; color: #94a3b8; }
    .alts ul { margin: 6px 0 0; padding-left: 18px; }
    .iface { color: #64748b; }
  </style>
</head>
<body>
  <main class="card">
    <div class="qr-box" aria-label="iPhone QR Kodu">${qrSvg}</div>
    <div>
      <h1>Çiğdem Fit 3D · iPhone Bağlantısı</h1>
      <p class="sub">Aynı ev Wi-Fi ağından anında kurulum ve test</p>
      <div class="url-pill">${escapeHtml(primaryUrl)}</div>
      <ol>
        <li>iPhone’unuzun Windows bilgisayar ile <strong>aynı Wi-Fi ağına</strong> bağlı olduğundan emin olun.</li>
        <li>iPhone <strong>Kamera</strong> uygulamasını açıp soldaki QR kodu okutun ve çıkan Safari bağlantısına dokunun.</li>
        <li>Safari açıldığında alttaki <strong>Paylaş (yukarı ok) → “Ana Ekrana Ekle” → Ekle</strong> adımıyla ana ekrana tam ekran ikon olarak sabitleyin.</li>
      </ol>
      <div class="tip">
        Bağlanmazsa Windows Defender Güvenlik Duvarı’nın <strong>Node.js (${port} TCP)</strong> veya yerel ağ erişimine izin verdiğinden emin olun.
      </div>
      <div class="alts">
        Diğer ağ adresleri:
        <ul>${altLinks}</ul>
      </div>
    </div>
  </main>
</body>
</html>`;
}

async function createAppServer() {
  const candidates = getCandidateLanIps();
  const primaryIp = candidates[0]?.ip || '127.0.0.1';

  let boundPort = BASE_PORT;
  let server = null;

  const handler = async (req, res) => {
    try {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      if (urlPath === '/kurulum' || urlPath === '/kurulum/') {
        const primaryUrl = `http://${primaryIp}:${boundPort}/`;
        const allUrls =
          candidates.length > 0
            ? candidates.map((c) => ({ name: c.name, url: `http://${c.ip}:${boundPort}/` }))
            : [{ name: 'Loopback', url: primaryUrl }];
        const qrSvg = await QRCode.toString(primaryUrl, {
          type: 'svg',
          margin: 1,
          color: { dark: '#140e22', light: '#ffffff' },
        });
        const html = renderPairingHtml(primaryUrl, allUrls, qrSvg, boundPort);
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
        res.end(html);
        return;
      }

      const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
      const fullPath = path.resolve(DIST_DIR, rel);
      const distRootResolved = path.resolve(DIST_DIR);

      if (!fullPath.startsWith(distRootResolved) || !fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not found');
        return;
      }

      const ext = path.extname(fullPath).toLowerCase();
      const mime = MIME_TYPES[ext] || 'application/octet-stream';
      const cacheCtl = ext === '.glb' ? 'public, max-age=86400' : 'no-cache';
      res.writeHead(200, { 'Content-Type': mime, 'Cache-Control': cacheCtl });
      fs.createReadStream(fullPath).pipe(res);
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(String(err));
    }
  };

  for (let p = BASE_PORT; p <= BASE_PORT + 10; p++) {
    try {
      server = http.createServer(handler);
      await new Promise((resolve, reject) => {
        server.once('error', reject);
        server.listen(p, '0.0.0.0', () => {
          boundPort = p;
          resolve();
        });
      });
      break;
    } catch {
      server = null;
    }
  }

  if (!server) {
    console.error(`5195-${BASE_PORT + 10} portlari mesgul; sunucu baslatilamadi.`);
    process.exit(1);
  }

  return { server, port: boundPort, primaryIp, candidates };
}

const { server, port, primaryIp } = await createAppServer();
const lanUrl = `http://${primaryIp}:${port}/`;
const pairingUrl = `http://127.0.0.1:${port}/kurulum`;

if (isCheckMode) {
  try {
    const endpoints = ['/', '/manifest.webmanifest', '/apple-touch-icon.png', '/sw.js', '/kurulum'];
    for (const ep of endpoints) {
      const resp = await fetch(`http://127.0.0.1:${port}${ep}`);
      if (resp.status !== 200) {
        throw new Error(`Expected HTTP 200 for ${ep}, got ${resp.status}`);
      }
      const textOrBuf = ep === '/apple-touch-icon.png' ? await resp.arrayBuffer() : await resp.text();
      if (ep === '/kurulum' && !textOrBuf.includes('<svg')) {
        throw new Error('/kurulum missing inline QR <svg>');
      }
      if (ep === '/manifest.webmanifest' && !textOrBuf.includes('"standalone"')) {
        throw new Error('/manifest.webmanifest missing standalone display mode');
      }
      console.log(`[iphone:check] OK ${resp.status} ${ep}`);
    }
    console.log(`[iphone:check] ALL CHECKS PASSED (LAN URL: ${lanUrl})`);
    server.close();
    process.exit(0);
  } catch (err) {
    console.error('[iphone:check] FAILED:', err);
    server.close();
    process.exit(1);
  }
} else {
  const termQr = await QRCode.toString(lanUrl, { type: 'terminal', small: true });
  console.log('\n==============================================================');
  console.log('  CIGDEM FIT 3D — iPHONE WI-FI ESLESTIRME SUNUCUSU HAZIR');
  console.log('==============================================================');
  console.log(`  iPhone Safari Adresi : ${lanUrl}`);
  console.log(`  Bilgisayar Ekrani    : ${pairingUrl}`);
  console.log('--------------------------------------------------------------');
  console.log(termQr);
  console.log('  iPhone Kamerasi ile yukaridaki QR kodu okutun -> Safari -> Paylas -> Ana Ekrana Ekle.');
  console.log('  Kapatmak icin bu pencereyi kapatin veya Ctrl+C tuslayin.\n');

  exec(`start "" "${pairingUrl}"`);
}
