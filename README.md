# @getblockkit/lang

BlockKit's command language: RCON commands with placeholders that are filled in from metafields.

```
lp user { player.minecraft_name } parent addtemp vip { product.days }d
```

A placeholder is `{ namespace.handle }`, where the namespace is `player`, `product`, `order` or `shop` and the handle is one of the shop's metafield definitions in it. `{ player.minecraft_name }`, `{ player.minecraft_uuid }` and `{ order.id }` are built in, and the first syntax's `{player}`, `{uuid}` and `{order}` still work. Braces around anything else, like JSON (`{"text":"hi"}`) or NBT (`{Count:1b}`), are left as they are.

The package has no dependencies and never fetches anything: callers pass in the variables a shop has, from its metafield definitions.

| Function | Used by | What it does |
| --- | --- | --- |
| `variablesOf(definitions)` | both | The built-ins plus one variable per metafield definition |
| `tokenize(source)` | both | Cuts a command into tokens with their start and end positions: command, selector, number, string, placeholder, text |
| `highlight(source, variables)` | dashboard | Spans to colour; unknown placeholders are `invalid`, with why |
| `complete(source, cursor, variables)` | dashboard | The variables to suggest at the cursor, and the range picking one replaces |
| `check(source, variables)` | backend | Diagnostics for malformed or unknown placeholders, to validate a command on save |
| `render(source, values)` | backend | Fills placeholders in, or fails with why: a missing value, a line break in any value, or spaces in a `player` or `order` value, which could add arguments to the command |

## Development

```bash
npm install
npm test
npm run typecheck
```

## Installing

The package is installed from this repository, at a version tag:

```bash
npm install github:getblockkit/blockkit-lang#v0.2.0
```

The package is its TypeScript source, with no build step: the backend's Wrangler and Vitest, the dashboard's Vite and both repos' `tsc` compile it with the rest of their code. So installing needs no build, registry or token, but it can only be used through a TypeScript-aware bundler, not from plain Node.

## Releasing

Bump `version` in `package.json`, commit, then tag and push it:

```bash
git tag v0.2.0
git push origin master v0.2.0
```

Then point the backend and dashboard at the new tag.
