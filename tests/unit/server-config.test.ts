import { describe, expect, it } from 'vitest';
import { readServerConfig } from '../../server/src/gameServer';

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
});
