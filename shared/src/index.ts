export const FOUNDATION_STAGE = 'Stage 1' as const;

export type HealthResponse = {
  status: 'ok';
  service: 'jung-manch-server';
  stage: typeof FOUNDATION_STAGE;
};
