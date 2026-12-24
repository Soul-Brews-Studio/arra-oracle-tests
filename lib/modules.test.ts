import { expect, test } from 'bun:test';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dir, '..');

test('every folder below modules/ has its switch, and every switch its folder', () => {
  const switches = Object.keys(JSON.parse(fs.readFileSync(path.join(root, 'modules.json'), 'utf-8')));
  expect(switches.sort()).toEqual(fs.readdirSync(path.join(root, 'modules')).sort());
});
