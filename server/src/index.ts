import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { FOUNDATION_STAGE, type HealthResponse } from '@jung-manch/shared';

const port = Number.parseInt(process.env.PORT ?? '2567', 10);
const host = process.env.HOST ?? '127.0.0.1';

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be an integer between 1 and 65535');
}

function sendJson(response: ServerResponse, statusCode: number, payload: HealthResponse): void {
  response.writeHead(statusCode, { 'content-type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(payload));
}

function requestHandler(request: IncomingMessage, response: ServerResponse): void {
  if (request.method === 'GET' && request.url === '/health') {
    sendJson(response, 200, {
      status: 'ok',
      service: 'jung-manch-server',
      stage: FOUNDATION_STAGE
    });
    return;
  }

  response.writeHead(404, { 'content-type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify({ error: 'Not found' }));
}

const server = createServer(requestHandler);

server.on('error', (error: Error) => {
  console.error('Server error:', error.message);
  process.exitCode = 1;
});

function shutdown(signal: string): void {
  console.info(`${signal} received; shutting down.`);
  server.close((error?: Error) => {
    if (error) {
      console.error('Shutdown error:', error.message);
      process.exitCode = 1;
    }
    process.exit();
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

server.listen(port, host, () => {
  console.info(`Jung Manch server listening at http://${host}:${port}`);
});
