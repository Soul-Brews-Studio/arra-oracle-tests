import { expect, test } from 'bun:test';
import { ask } from '../../lib/ask.ts';

for (const [what, method, path, status] of [
  ['a note that is not there', 'GET', '/api/doc/no-such-note', 404],
  ['a route that is not there', 'GET', '/api/nothing-here', 404],
  ['a search without words', 'GET', '/api/search', 400],
] as const) test(`${what}: ${status}, and the answer says why`, async () => {
  const answer = await ask(method, path);
  expect(answer.status).toBe(status);
  expect(answer.body).toMatchObject({ success: false, error: expect.any(String) });
});
