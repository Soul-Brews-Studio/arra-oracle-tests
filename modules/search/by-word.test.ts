import { beforeAll, expect, test } from 'bun:test';
import { ask, learn } from '../../lib/ask.ts';

let boat: string, kettle: string;
beforeAll(async () => {
  boat = await learn('The green boat needs new rope');
  kettle = await learn('The iron kettle leaks at the spout');
});
const found = async (words: string) => {
  const { status, body } = await ask('GET', `/api/search?mode=fts&q=${encodeURIComponent(words)}`);
  expect(status).toBe(200);
  return body.data.results.map((note: { id: string }) => note.id);
};

test('a word finds the note that has it, and not the other one', async () => {
  expect(await found('rope')).toEqual([boat]);
  expect(await found('spout')).toEqual([kettle]);
});

test('a word that is in no note finds nothing', async () => {
  expect(await found('zeppelin')).toEqual([]);
});
