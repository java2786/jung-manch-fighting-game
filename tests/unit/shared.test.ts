import { describe, expect, it } from 'vitest';
import { FOUNDATION_STAGE, type HealthResponse } from '@jung-manch/shared';

describe('shared foundation contract', () => {
  it('provides the Stage 1 marker used by client and server', () => {
    const response: HealthResponse = {
      status: 'ok',
      service: 'jung-manch-server',
      stage: FOUNDATION_STAGE
    };

    expect(response.stage).toBe('Stage 1');
    expect(response.status).toBe('ok');
  });
});
