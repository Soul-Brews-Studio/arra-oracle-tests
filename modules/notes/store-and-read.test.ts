import { expect, test } from 'bun:test';
import { ask, learn } from '../../lib/ask.ts';

test('a stored note is read back by its id, with its words and concepts', async () => {
  const id = await learn('The lamp oil lies behind the kiln', ['lamp']);
  const { status, body } = await ask('GET', `/api/doc/${id}`);
  expect(status).toBe(200);
  expect(body.data).toMatchObject({ id, type: 'learning', concepts: ['lamp'] });
  expect(body.data.content).toContain('The lamp oil lies behind the kiln');
});

test('a stored note is in the list', async () => {
  const id = await learn('The north gate shuts at dusk');
  const { body } = await ask('GET', '/api/list?limit=50');
  expect(body.data.results.map((note: { id: string }) => note.id)).toContain(id);
});
