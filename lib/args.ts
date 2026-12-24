export interface Args { modules: string[]; all: boolean; list: boolean; help: boolean; code?: string; ref?: string }

/** Read the command line. Throws with a sentence for the person who typed it. */
export function readArgs(argv: string[]): Args {
  const args: Args = { modules: [], all: false, list: false, help: false };
  for (let i = 0; i < argv.length; i += 1) {
    const word = argv[i]!;
    if (word === '--all') args.all = true;
    else if (word === '--list') args.list = true;
    else if (word === '--help' || word === '-h') args.help = true;
    else if (word === '--code' || word === '--ref') {
      const value = argv[i += 1];
      if (!value || value.startsWith('-')) throw new Error(`${word} needs a value`);
      args[word === '--code' ? 'code' : 'ref'] = value;
    } else if (word.startsWith('-')) throw new Error(`Unknown option: ${word}`);
    else args.modules.push(word);
  }
  if (args.code && args.ref) throw new Error('Give --code or --ref, not both');
  return args;
}

/** Which modules run: the named ones, also when they are off; all of them; or those that are on. */
export function choose(args: Pick<Args, 'modules' | 'all'>, switches: Record<string, boolean>): string[] {
  const known = Object.keys(switches);
  const unknown = args.modules.filter((name) => !known.includes(name));
  if (unknown.length) throw new Error(`No such module: ${unknown.join(', ')}. There are: ${known.join(', ')}`);
  if (args.modules.length) return known.filter((name) => args.modules.includes(name));
  return args.all ? known : known.filter((name) => switches[name]);
}
