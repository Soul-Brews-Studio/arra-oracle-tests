import { expect, test } from 'bun:test';
import { choose, readArgs } from './args.ts';

const SWITCHES = { health: true, notes: true, studio: false };

test('no name: what is on. --all: everything. A name: that one, also when it is off', () => {
  expect(choose(readArgs([]), SWITCHES)).toEqual(['health', 'notes']);
  expect(choose(readArgs(['--all']), SWITCHES)).toEqual(['health', 'notes', 'studio']);
  expect(choose(readArgs(['studio']), SWITCHES)).toEqual(['studio']);
});

test('a wrong word is refused, not skipped', () => {
  expect(() => choose(readArgs(['serach']), SWITCHES)).toThrow('No such module: serach');
  expect(() => readArgs(['--al'])).toThrow('Unknown option: --al');
  expect(() => readArgs(['--ref'])).toThrow('--ref needs a value');
  expect(() => readArgs(['--ref', 'delta', '--code', '.'])).toThrow('not both');
});
