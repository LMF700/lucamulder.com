import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';

const here = path.dirname(fileURLToPath(import.meta.url));
const CLIENT_DIR = path.resolve(here, '..', '..', 'client');

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '127.0.0.1';

const app = express();
app.disable('x-powered-by');

// Serves client/index.html, css/, js/ and assets/ as static files.
app.use(express.static(CLIENT_DIR));

// The client calls this on load to confirm it can reach the server.
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

const server = http.createServer(app);

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`[server] Port ${PORT} is already in use. Stop the other process or set PORT to a different number.`);
  } else {
    console.error('[server] Failed to start:', error);
  }
  process.exit(1);
});

server.listen(PORT, HOST, () => {
  console.log(`[server] Stickman Warfare listening on http://${HOST}:${PORT}`);
  console.log(`[server] Serving client from ${CLIENT_DIR}`);
});

function shutdown(signal) {
  console.log(`[server] ${signal} received, shutting down...`);
  server.close(() => {
    console.log('[server] Closed cleanly.');
    process.exit(0);
  });
  server.closeIdleConnections();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));