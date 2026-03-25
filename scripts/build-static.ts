/**
 * build-static.ts – Pre-renders Express routes to static HTML files.
 *
 * Usage: npx ts-node scripts/build-static.ts
 *        or via: npm run build
 *
 * What it does:
 *   1. Starts the Express app on an ephemeral port (no .env required).
 *   2. Fetches each listed route over HTTP and saves the response as HTML.
 *   3. Copies the contents of src/public/ (CSS, images, etc.) into dist/
 *      so relative asset paths (/css/styles.css) resolve correctly on S3.
 *
 * Output layout:
 *   dist/
 *     index.html          ← /
 *     about/index.html    ← /about
 *     contact/index.html  ← /contact
 *     shop/index.html     ← /shop
 *     telehealth/index.html ← /telehealth
 *     css/
 *       styles.css
 */

import http from 'http';
import fs from 'fs';
import path from 'path';

// Import the configured Express app (does NOT call listen).
import app from '../src/app';

// ─── Configuration ────────────────────────────────────────────────────────────

const DIST = path.resolve(__dirname, '../dist');
const PUBLIC_SRC = path.resolve(__dirname, '../src/public');

/** Routes to pre-render and their output file paths inside dist/. */
const ROUTES: Array<{ route: string; file: string }> = [
  { route: '/', file: 'index.html' },
  { route: '/about', file: 'about/index.html' },
  { route: '/contact', file: 'contact/index.html' },
  { route: '/shop', file: 'shop/index.html' },
  { route: '/telehealth', file: 'telehealth/index.html' },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Fetches a single route from the running server and returns the HTML body. */
function fetchRoute(server: http.Server, route: string): Promise<string> {
  const { port } = server.address() as { port: number };
  return new Promise((resolve, reject) => {
    http
      .get(`http://127.0.0.1:${port}${route}`, (res) => {
        if (res.statusCode !== 200) {
          reject(new Error(`${route} returned HTTP ${res.statusCode}`));
          return;
        }
        let body = '';
        res.setEncoding('utf-8');
        res.on('data', (chunk) => (body += chunk));
        res.on('end', () => resolve(body));
      })
      .on('error', reject);
  });
}

/** Recursively copies a directory tree from src to dest. */
async function copyDir(src: string, dest: string): Promise<void> {
  await fs.promises.mkdir(dest, { recursive: true });
  const entries = await fs.promises.readdir(src, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      await copyDir(srcPath, destPath);
    } else {
      await fs.promises.copyFile(srcPath, destPath);
    }
  }
}

// ─── Main ────────────────────────────────────────────────────────────────────

async function main(): Promise<void> {
  console.log('🔨 UniHealth – static build\n');

  // 1. Clean output directory
  await fs.promises.rm(DIST, { recursive: true, force: true });
  await fs.promises.mkdir(DIST, { recursive: true });

  // 2. Start the Express app on a random free port
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as { port: number };
  console.log(`   Server listening on port ${port}\n`);

  try {
    // 3. Pre-render each route to an HTML file
    for (const { route, file } of ROUTES) {
      const html = await fetchRoute(server, route);
      const outPath = path.join(DIST, file);
      await fs.promises.mkdir(path.dirname(outPath), { recursive: true });
      await fs.promises.writeFile(outPath, html, 'utf-8');
      console.log(`   ✓  ${route.padEnd(15)} → dist/${file}`);
    }

    // 4. Copy static assets (CSS, fonts, images, etc.)
    console.log('\n   Copying static assets...');
    await copyDir(PUBLIC_SRC, DIST);
    console.log('   ✓  src/public/ → dist/');
  } finally {
    // Always shut the ephemeral server down
    server.close();
  }

  console.log('\n✅ Static build complete.  Output: dist/\n');
}

main().catch((err: Error) => {
  console.error('\n❌ Build failed:', err.message);
  process.exit(1);
});
