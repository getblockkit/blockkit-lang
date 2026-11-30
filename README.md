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
npm run build
```

## Publishing

Bump `version` in `package.json`, then publish a GitHub release tagged `v<version>`. The `Publish package` workflow publishes it to GitHub Packages.
