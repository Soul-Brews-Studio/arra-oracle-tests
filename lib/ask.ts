/** Ask the server that `arra-test` started for this run. */
export async function ask(method: string, path: string, body?: unknown): Promise<{ status: number; body: any }> {
  const url = process.env.ARRA_TEST_URL;
  if (!url) throw new Error('Run these tests with arra-test: it starts the server they ask');
  const res = await fetch(url + path, {
    method, signal: AbortSignal.timeout(10_000),
    ...(body === undefined ? {} : { headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }),
  });
  return { status: res.status, body: await res.json() };
}

/** Store a note and give back its id. */
export async function learn(pattern: string, concepts: string[] = []): Promise<string> {
  const { status, body } = await ask('POST', '/api/learn', { pattern, concepts });
  if (status !== 200 || !body.id) throw new Error(`The note was not stored: ${status} ${JSON.stringify(body)}`);
  return body.id;
}
