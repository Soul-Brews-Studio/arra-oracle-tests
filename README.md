# arra-oracle-tests

Tests for [arra-oracle-v3](https://github.com/Soul-Brews-Studio/arra-oracle-v3) from the outside. `arra-test` starts a server of
any version and asks it over HTTP. The server gets a free port, a made-up home and an empty notes folder: never your own notes,
never a server that already runs. Needs bun 1.4 or later.

## From the code repo: did my change break anything?

```bash
bun add -d github:Soul-Brews-Studio/arra-oracle-tests#v0.1.0   # once
bunx arra-test                   # the modules that are on
bunx arra-test search notes      # only these
```

## From this repo: does this test hold on that version?

```bash
bun bin/arra-test.ts --code ../arra-oracle-v3   # a folder on this machine
bun bin/arra-test.ts --ref delta                # a branch, a tag or a full commit id, fetched from GitHub
```

## Modules

A module is a folder below `modules/`. `modules.json` switches it on or off; `--list` shows them. A module that is named runs also
when it is off, and `--all` runs every one: use that before a merge. Each module gets a server of its own.

## Add a test

1. Write `modules/<name>/<what>.test.ts` with `ask` and `learn` from `lib/ask.ts`. A new folder also needs a line in `modules.json`.
2. Run it: `bun bin/arra-test.ts <name> --code ../arra-oracle-v3`.

A test here knows only what the server answers. One that imports the code belongs into `tests/` of the code repo.
