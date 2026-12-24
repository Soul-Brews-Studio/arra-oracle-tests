import fs from 'node:fs';
import path from 'node:path';

const LISTENS = /HTTP Server (?:listening on|→) http:\/\/localhost:([1-9]\d*)/;

export interface Server { url: string; stop(): Promise<void> }

/**
 * Start the server of `code` on a free port the system picks, with a home, a data folder and a notes folder of its own below
 * `root`. Nothing of the shell's environment but PATH reaches it: no token, no real data folder.
 */
export async function startServer(code: string, root: string, timeoutMs = 30_000): Promise<Server> {
  const at = (name: string) => { const dir = path.join(root, name); fs.mkdirSync(dir, { recursive: true }); return dir; };
  at('notes/ψ/memory/learnings');
  const child = Bun.spawn([process.execPath, '--no-env-file', 'src/server.ts'], {
    cwd: code, stdout: 'pipe', stderr: 'pipe',
    env: {
      PATH: process.env.PATH ?? '', HOME: at('home'), TMPDIR: at('tmp'),
      ORACLE_DATA_DIR: at('data'), ORACLE_REPO_ROOT: at('notes'), ORACLE_PORT: '0',
      ORACLE_EMBEDDER: 'none', ORACLE_FILE_WATCHER: '0',
    },
  });
  let text = '';
  const read = async (stream: ReadableStream<Uint8Array>) => {
    const decoder = new TextDecoder();
    for await (const chunk of stream) text += decoder.decode(chunk, { stream: true });
  };
  void Promise.allSettled([read(child.stdout), read(child.stderr)]);
  const stop = async () => { child.kill(); await child.exited; };
  const end = Date.now() + timeoutMs;
  while (child.exitCode === null && Date.now() < end) {
    const port = LISTENS.exec(text)?.[1];
    if (port) {
      const url = `http://127.0.0.1:${port}`;
      if (await fetch(`${url}/api/health`, { signal: AbortSignal.timeout(2000) }).then((res) => res.ok, () => false)) return { url, stop };
    }
    await Bun.sleep(50);
  }
  await stop();
  throw new Error(`The server did not start. It wrote:\n${text.slice(-3000)}`);
}
