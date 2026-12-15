import { createServer } from 'node:http';
import { readFileSync, readdirSync } from 'node:fs';

const dist = new URL('./dist/', import.meta.url);
const files = new Map();
function add(path, filename, type) {
  files.set(path, { type, body: readFileSync(new URL(filename, dist)) });
}

// Postroll's single-file build embeds the JS and CSS in index.html.
add('/', 'index.html', 'text/html; charset=utf-8');
files.set('/index.html', files.get('/'));
for (const name of readdirSync(dist)) {
  if (/^postroll-icon[-\w]*\.svg$/.test(name)) {
    add('/' + name, name, 'image/svg+xml');
  }
}

const port = Number(process.env.PORT || 10000);
createServer((req, res) => {
  if (!['GET', 'HEAD'].includes(req.method)) {
    return res.writeHead(405, { Allow: 'GET, HEAD' }).end();
  }
  const file = files.get(req.url.split('?')[0]);
  if (!file) return res.writeHead(404).end('Not found');
  res.writeHead(200, {
    'Content-Type': file.type,
    'Content-Length': file.body.length,
    'Cache-Control': 'no-cache',
    'X-Content-Type-Options': 'nosniff',
  });
  res.end(req.method === 'HEAD' ? undefined : file.body);
}).listen(port, '0.0.0.0', () => console.log('Postroll listening on port', port));

// Optional server-only connection check. No public database routes.
const uri = process.env.MONGODB_URI?.trim();
let client;
if (uri) {
  try {
    const { MongoClient } = await import('mongodb');
    client = new MongoClient(uri, { serverSelectionTimeoutMS: 8000 });
    await client.connect();
    await client.db().command({ ping: 1 });
    console.log('MongoDB connected. Ping successful.');
  } catch (error) {
    await client?.close().catch(() => {});
    console.error(error.code === 'ERR_MODULE_NOT_FOUND'
      ? 'MongoDB driver missing. Install mongodb@6 before deploying.'
      : 'MongoDB connection failed. Check MONGODB_URI, credentials and network access.');
  }
} else {
  console.log('MONGODB_URI is unset. Serving Postroll without MongoDB.');
}
