import { describe, expect, it } from 'vitest';
import { createGameServer, readServerConfig } from '../../server/src/gameServer';

describe('production server configuration', () => {
  it('requires an explicit list of HTTPS frontend origins in production', () => {
    expect(() => readServerConfig({ NODE_ENV: 'production' })).toThrow(/ALLOWED_ORIGINS.*HTTPS/);
    expect(() => readServerConfig({ NODE_ENV: 'production', ALLOWED_ORIGINS: 'http://example.com' })).toThrow(/HTTPS origins/);
    expect(() => readServerConfig({ NODE_ENV: 'production', ALLOWED_ORIGINS: 'not-an-origin' })).toThrow(/HTTPS origins/);
    expect(() => readServerConfig({ NODE_ENV: 'production', ALLOWED_ORIGINS: 'https://game.example.com/' })).toThrow(/exact HTTPS origins/);
    expect(() => readServerConfig({ NODE_ENV: 'production', ALLOWED_ORIGINS: ',,' })).toThrow(/exact HTTPS origins/);
  });

  it('accepts exact secure origins and requires an Origin header in production', () => {
    const config = readServerConfig({ NODE_ENV: 'production', ALLOWED_ORIGINS: 'https://jung-manch.pages.dev,https://game.example.com' });
    expect(config.allowedOrigins).toEqual(['https://jung-manch.pages.dev', 'https://game.example.com']);
    expect(config.requireOrigin).toBe(true);
  });

  it('keeps local development defaults outside production', () => {
    const config = readServerConfig({ NODE_ENV: 'development' });
    expect(config.allowedOrigins).toEqual(['http://127.0.0.1:5173', 'http://localhost:5173']);
    expect(config.requireOrigin).toBe(false);
  });

  it('serves health to an allowed HTTPS origin and rejects an unapproved origin without terminating the server', async () => {
    const config = readServerConfig({ NODE_ENV: 'production', PORT: '0', HOST: '127.0.0.1', ALLOWED_ORIGINS: 'https://allowed.example' });
    const running = createGameServer(config, { gracefullyShutdown: false });
    try {
      await running.gameServer.listen(0, '127.0.0.1');
      const address = running.gameServer.transport.server?.address();
      if (!address || typeof address === 'string') throw new Error('Production-configured test server did not bind a TCP port.');
      const healthUrl = `http://127.0.0.1:${address.port}/health`;
      const allowed = await fetch(healthUrl, { headers: { Origin: 'https://allowed.example' } });
      expect(allowed.status).toBe(200);
      expect(allowed.headers.get('access-control-allow-origin')).toBe('https://allowed.example');
      expect(await allowed.json()).toMatchObject({ status: 'ok', service: 'jung-manch-server' });

      const blocked = await fetch(healthUrl, { headers: { Origin: 'https://not-allowed.example' } });
      expect(blocked.status).toBe(403);
      expect(blocked.headers.get('access-control-allow-origin')).toBe('');

      const healthyAfterBlock = await fetch(healthUrl, { headers: { Origin: 'https://allowed.example' } });
      expect(healthyAfterBlock.status).toBe(200);
    } finally {
      await running.close();
    }
  });
});
