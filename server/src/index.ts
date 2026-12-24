import { createGameServer, readServerConfig } from './gameServer.js';

try {
  process.loadEnvFile(new URL('../../.env', import.meta.url));
} catch (error) {
  if (!(error instanceof Error) || !('code' in error) || error.code !== 'ENOENT') throw error;
}

const config = readServerConfig();
const runningServer = createGameServer(config);
await runningServer.gameServer.listen(config.port, config.host);
console.info(`Jung Manch Colyseus server listening on ${config.host}:${config.port}`);

let shuttingDown = false;
async function shutdown(signal: string): Promise<void> {
  if (shuttingDown) return;
  shuttingDown = true;
  console.info(`${signal} received; shutting down.`);
  await runningServer.close();
  process.exit(0);
}

process.on('SIGINT', () => { void shutdown('SIGINT'); });
process.on('SIGTERM', () => { void shutdown('SIGTERM'); });
