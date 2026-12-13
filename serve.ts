// Local play server: serves game/ over HTTP so the lake can be opened
// in a desktop browser exactly as the entry will be served.
//
//   node serve.ts          then open http://localhost:8080
//
// Screenshot scenes live at ?shot=cast, ?shot=fight, ?shot=catch and
// ?shot=ledger, each accepting a &seed= for repeatable particles.

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { dirname, extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root: string = join(dirname(fileURLToPath(import.meta.url)), 'game');
const port: number = Number(process.env.PORT ?? 8080);

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
};

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? '/', 'http://localhost');
    const rel = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
    const filePath = normalize(join(root, rel));
    if (!filePath.startsWith(root)) {
      res.writeHead(403).end('outside the lake');
      return;
    }
    const body = await readFile(filePath);
    res.writeHead(200, { 'content-type': MIME[extname(filePath)] ?? 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404).end('not in the ledger');
  }
});

server.listen(port, () => {
  console.log(`Dawn Ledger at http://localhost:${port}  (shots: ?shot=cast|fight|catch|ledger)`);
});
