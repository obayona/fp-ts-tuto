# TypeScript scripts

Install dependencies:

```sh
pnpm install
```

Run the existing entry point:

```sh
pnpm start
```

Run any standalone TypeScript file through the package command:

```sh
pnpm script path/to/script1.ts
```

You can also invoke `tsx` directly with `pnpm tsx path/to/script1.ts`.

With Node 22.18 or newer, files that use erasable TypeScript syntax can also run
directly:

```sh
node path/to/script2.ts
```

Type-check all TypeScript files without running them:

```sh
pnpm typecheck
```

To add a short command for a frequently used script, add it under `scripts` in
`package.json`:

```json
{
  "scripts": {
    "script1": "node --import=tsx path/to/script1.ts"
  }
}
```

Then run it with:

```sh
pnpm script1
```
