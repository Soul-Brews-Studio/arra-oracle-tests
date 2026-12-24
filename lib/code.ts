import fs from 'node:fs';
import path from 'node:path';

export const CODE_REPO = 'https://github.com/Soul-Brews-Studio/arra-oracle-v3';

const nameIn = (dir: string): string | null => {
  try { return JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf-8')).name; } catch { return null; }
};

/** The folder with the code: the named one, or the nearest one at or above where the command was typed. */
export function codeFolder(named: string | undefined, cwd = process.cwd()): string {
  if (named) {
    const dir = path.resolve(cwd, named);
    if (nameIn(dir) !== 'arra-oracle-v3') throw new Error(`${dir} is not a checkout of arra-oracle-v3`);
    return dir;
  }
  for (let dir = cwd; ; dir = path.dirname(dir)) {
    if (nameIn(dir) === 'arra-oracle-v3') return dir;
    if (dir === path.dirname(dir)) throw new Error('No code to test here. Give --code <folder> or --ref <branch, tag or commit>');
  }
}

async function run(cmd: string[], cwd: string): Promise<void> {
  const child = Bun.spawn(cmd, { cwd, stdout: 'ignore', stderr: 'pipe' });
  const said = await new Response(child.stderr).text();
  if (await child.exited !== 0) throw new Error(`${cmd.join(' ')} failed:\n${said.trim().slice(-1500)}`);
}

/** Fetch one branch, tag or full commit id into `dir` and install what it needs. */
export async function fetchCode(ref: string, dir: string, repo = CODE_REPO): Promise<string> {
  fs.mkdirSync(dir, { recursive: true });
  await run(['git', 'init', '-q'], dir);
  await run(['git', 'fetch', '-q', '--depth', '1', repo, ref], dir);
  await run(['git', 'checkout', '-q', 'FETCH_HEAD'], dir);
  await run(['bun', 'install', '--frozen-lockfile'], dir);
  return codeFolder(dir);
}
