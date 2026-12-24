#!/usr/bin/env bun
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { choose, readArgs } from '../lib/args.ts';
import { codeFolder, fetchCode } from '../lib/code.ts';
import { startServer } from '../lib/server.ts';

const HELP = `arra-test [module...] [--all] [--code <folder> | --ref <branch, tag or commit>] [--list]

  arra-test                 the modules that are on in modules.json
  arra-test search notes    these modules, also when they are off
  arra-test --all           every module, whatever is switched off
  --code ../arra-oracle-v3  test that folder (default: the checkout you are in)
  --ref delta               fetch that version from GitHub and test it`;

const HERE = path.resolve(import.meta.dir, '..');

async function main(): Promise<number> {
  const args = readArgs(process.argv.slice(2));
  if (args.help) { console.log(HELP); return 0; }
  const switches = JSON.parse(fs.readFileSync(path.join(HERE, 'modules.json'), 'utf-8')) as Record<string, boolean>;
  if (args.list) { for (const [name, on] of Object.entries(switches)) console.log(`${on ? 'on ' : 'off'}  ${name}`); return 0; }
  const names = choose(args, switches);
  if (!names.length) throw new Error('Every module is off. Name one, or use --all');
  const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'arra-test-')));
  try {
    const code = args.ref ? await fetchCode(args.ref, path.join(root, 'code')) : codeFolder(args.code);
    const { version } = JSON.parse(fs.readFileSync(path.join(code, 'package.json'), 'utf-8'));
    console.log(`Testing ${version} in ${args.ref ? `${args.ref} from GitHub` : code}`);
    const off = Object.keys(switches).filter((name) => !names.includes(name));
    console.log(`Modules: ${names.join(', ')}${off.length ? ` (not run: ${off.join(', ')})` : ''}`);
    // bun finds no tests below a node_modules folder, and that is where this package lies when it is installed
    const tests = path.join(root, 'tests');
    for (const part of ['lib', 'package.json', ...names.map((name) => `modules/${name}`)]) fs.cpSync(path.join(HERE, part), path.join(tests, part), { recursive: true });
    let red = 0;
    for (const name of names) { // a server for each module: none sees the notes of another
      const server = await startServer(code, path.join(root, 'servers', name));
      try {
        const child = Bun.spawn([process.execPath, 'test', `./modules/${name}/`], { cwd: tests, env: { ...process.env, ARRA_TEST_URL: server.url }, stdout: 'inherit', stderr: 'inherit' });
        if (await child.exited !== 0) { red += 1; console.error(`RED: ${name}`); }
      } finally { await server.stop(); }
    }
    console.log(red ? `${red} of ${names.length} modules red` : `${names.length} modules green`);
    return red ? 1 : 0;
  } finally { fs.rmSync(root, { recursive: true }); }
}

try { process.exitCode = await main(); } catch (error) { console.error((error as Error).message); process.exitCode = 2; }
