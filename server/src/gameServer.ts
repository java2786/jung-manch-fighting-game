import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { Server, ServerError, matchMaker, type ServerOptions } from '@colyseus/core';
import { WebSocketTransport } from '@colyseus/ws-transport';
import { FOUNDATION_STAGE, PRIVATE_ROOM_NAME, type HealthResponse } from '@jung-manch/shared';
import { PrivateDuelRoom } from './rooms/PrivateDuelRoom.js';

export interface GameServerConfig {
  port: number;
  host: string;
  allowedOrigins: readonly string[];
  roomIdleTimeoutMs?: number;
  simulationTickRate?: number;
  matchDurationSeconds?: number;
  countdownSeconds?: number;
}

export interface RunningGameServer {
  gameServer: Server;
  close: () => Promise<void>;
}

export function createGameServer(config: GameServerConfig, serverOptions: Omit<ServerOptions, 'transport'> = {}): RunningGameServer {
  const allowedOrigins = new Set(config.allowedOrigins.map((origin) => origin.trim()).filter(Boolean));
  const requestHandler = (request: IncomingMessage, response: ServerResponse): void => {
    const origin = request.headers.origin;
    if (origin && !allowedOrigins.has(origin)) {
      response.writeHead(403, { 'content-type': 'application/json; charset=utf-8' });
      response.end(JSON.stringify({ error: 'Origin is not allowed.' }));
      return;
    }
    if (origin) {
      response.setHeader('Access-Control-Allow-Origin', origin);
      response.setHeader('Access-Control-Allow-Credentials', 'true');
      response.setHeader('Vary', 'Origin');
    }
    if (request.method === 'GET' && request.url === '/health') {
      const payload: HealthResponse = { status: 'ok', service: 'jung-manch-server', stage: FOUNDATION_STAGE };
      response.writeHead(200, { 'content-type': 'application/json; charset=utf-8' });
      response.end(JSON.stringify(payload));
      return;
    }
    if (request.url?.startsWith('/matchmake/')) return;
    response.writeHead(404, { 'content-type': 'application/json; charset=utf-8' });
    response.end(JSON.stringify({ error: 'Not found' }));
  };
  const httpServer = createServer(requestHandler);
  const transport = new WebSocketTransport({
    server: httpServer,
    verifyClient: (info, callback) => {
      const origin = info.origin;
      if (!origin || allowedOrigins.has(origin)) callback(true);
      else callback(false, 403, 'Origin is not allowed.');
    }
  });

  matchMaker.controller.getCorsHeaders = (request: IncomingMessage): Record<string, string> => {
    const origin = request.headers.origin;
    if (!origin) return { 'Access-Control-Allow-Origin': '*' };
    if (!allowedOrigins.has(origin)) throw new ServerError(403, 'Origin is not allowed.');
    return { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Credentials': 'true', Vary: 'Origin' };
  };

  const gameServer = new Server({ ...serverOptions, transport, greet: false });
  gameServer.define(PRIVATE_ROOM_NAME, PrivateDuelRoom, {
    idleTimeoutMs: config.roomIdleTimeoutMs,
    simulationTickRate: config.simulationTickRate,
    matchDurationSeconds: config.matchDurationSeconds,
    countdownSeconds: config.countdownSeconds
  });
  let isClosed = false;
  return {
    gameServer,
    close: async () => {
      if (isClosed) return;
      isClosed = true;
      await gameServer.gracefullyShutdown(false);
    }
  };
}

export function readServerConfig(environment: NodeJS.ProcessEnv = process.env): GameServerConfig {
  const port = Number.parseInt(environment.PORT ?? '2567', 10);
  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535 (0 is reserved for tests).');
  }
  const host = environment.HOST ?? '0.0.0.0';
  const simulationTickRate = parseRange(environment.SIMULATION_TICK_RATE, 60, 20, 120);
  const matchDurationSeconds = parseRange(environment.MATCH_DURATION_SECONDS, 90, 1, 300);
  const countdownSeconds = parseRange(environment.MATCH_COUNTDOWN_SECONDS, 3, 1, 10);
  const allowedOrigins = (environment.ALLOWED_ORIGINS ?? 'http://127.0.0.1:5173,http://localhost:5173')
    .split(',').map((origin) => origin.trim()).filter(Boolean);
  return { port, host, allowedOrigins, simulationTickRate, matchDurationSeconds, countdownSeconds };
}

function parseRange(value: string | undefined, fallback: number, minimum: number, maximum: number): number {
  if (value === undefined || value.trim() === '') return fallback;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= minimum && parsed <= maximum ? parsed : fallback;
}
