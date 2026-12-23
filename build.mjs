import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.join(__dirname, 'dist');

const STATIC_EXTENSIONS = new Set([
  '.html',
  '.css',
  '.js',
  '.jpg',
  '.jpeg',
  '.png',
  '.gif',
  '.svg',
  '.webp',
  '.webvp',
  '.ico',
  '.mp3',
  '.wav',
  '.ogg',
  '.woff',
  '.woff2',
]);

const EXCLUDED_FILES = new Set([
  'server.js',
  'build.mjs',
]);

fs.rmSync(distDir, { recursive: true, force: true });
fs.mkdirSync(distDir, { recursive: true });

// Copy public static assets from project root.
for (const entry of fs.readdirSync(__dirname, { withFileTypes: true })) {
  if (!entry.isFile()) continue;
  if (entry.name.startsWith('.')) continue;
  if (EXCLUDED_FILES.has(entry.name)) continue;

  const ext = path.extname(entry.name).toLowerCase();
  if (!STATIC_EXTENSIONS.has(ext)) continue;

  fs.copyFileSync(path.join(__dirname, entry.name), path.join(distDir, entry.name));
}

// Copy generated artwork preserving /src/assets/images/... paths.
const srcImagesDir = path.join(__dirname, 'src', 'assets', 'images');
if (fs.existsSync(srcImagesDir)) {
  const destImagesDir = path.join(distDir, 'src', 'assets', 'images');
  fs.mkdirSync(destImagesDir, { recursive: true });
  fs.cpSync(srcImagesDir, destImagesDir, { recursive: true });
}

console.log('Static build complete -> dist/');
