import { expect, test } from 'bun:test';
import { ask } from '../../lib/ask.ts';

test('a fresh server is up, says its version and has its database', async () => {
  const { status, body } = await ask('GET', '/api/health');
  expect(status).toBe(200);
  expect(body.data).toMatchObject({ status: 'ok', server: 'arra-oracle-v3', db: 'connected' });
  expect(body.data.version).toMatch(/^\d+\.\d+\.\d+/);
});
