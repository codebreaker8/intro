import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

// Do not expose server, config, dependency, or hidden files over HTTP.
const BLOCKED_FILES = new Set([
  '/server.js',
  '/build.mjs',
  '/vercel.json',
  '/package.json',
  '/package-lock.json',
  '/bun.lock',
  '/metadata.json',
  '/README.md',
]);

app.use((req, res, next) => {
  const reqPath = req.path;
  if (
    BLOCKED_FILES.has(reqPath) ||
    reqPath.startsWith('/node_modules') ||
    reqPath.split('/').some((segment) => segment.startsWith('.') && segment.length > 0)
  ) {
    return res.status(404).send('Not found');
  }
  next();
});

// Serve static HTML, images, audio, and other assets from the project root.
app.use(express.static(__dirname, { dotfiles: 'ignore' }));

app.get('/', (_req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`Server listening on http://${HOST}:${PORT}`);
});
