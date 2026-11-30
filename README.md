# @getblockkit/lang

[![Check](https://github.com/getblockkit/blockkit-lang/actions/workflows/lint.yml/badge.svg)](https://github.com/getblockkit/blockkit-lang/actions/workflows/lint.yml)

The command language behind [BlockKit](https://github.com/getblockkit): Minecraft RCON commands with placeholders that are filled in from a shop's metafields when an order is delivered.

```
lp user { player.minecraft_name } parent addtemp vip { product.days }d
```

This package parses those commands. It gives an editor what it needs to highlight, validate and autocomplete them, and gives a server a safe way to render them before they are sent over RCON.

- **No dependencies, no I/O.** Every function is pure. You pass in the variables a shop has; nothing is fetched.
- **No built-in vocabulary.** The language knows no namespaces, variables or short forms of its own. You decide which exist and which values must be one word.
- **Exact positions.** Every token, diagnostic and completion carries `start`/`end` offsets into the source, so an editor can point at the exact characters.
- **Safe by default.** `render` refuses to produce a command with a placeholder left in, or with a value that could change what the command does.

## Contents

- [Installation](#installation)
- [The language](#the-language)
- [Usage](#usage)
  - [Variables and dialect](#variables-and-dialect)
  - [Highlighting](#highlighting)
  - [Checking](#checking)
  - [Completions](#completions)
  - [Rendering](#rendering)
  - [Tokens](#tokens)
- [API reference](#api-reference)
- [Development](#development)
- [Releasing](#releasing)
- [License](#license)

## Installation

The package is installed straight from this repository, at a version tag:

```bash
npm install github:getblockkit/blockkit-lang#v0.3.0
```

It ships its TypeScript source with no build step, so no registry or token is needed. It has to be consumed through a TypeScript-aware toolchain (Vite, Wrangler, Vitest, `tsc`, esbuild and so on) and cannot be imported from plain Node. Your `tsconfig.json` should use `"moduleResolution": "Bundler"`.

## The language

A command is a single line of text sent to a Minecraft server. Anywhere in it, including inside quoted strings, a placeholder stands for a value:

```
{ namespace.handle }
```

| Part | Allowed |
| --- | --- |
| `namespace` | `a-z` first, then `a-z`, `0-9`, `_` |
| `handle` | `a-z`, `0-9`, `_` |
| spaces | optional, inside the braces: `{player.minecraft_name}` and `{ player.minecraft_name }` are the same |

Which `namespace.handle` paths exist is up to you: a placeholder is valid when its path is one of the variables you pass in. Both parts are required, so a one-word placeholder such as `{player}` is malformed.

Braces that don't look like a placeholder are left alone, so JSON text components and NBT pass through untouched:

```
tellraw @a {"text":"Thanks, { player.minecraft_name }!"}
give { player.minecraft_name } diamond_sword{Enchantments:[{id:sharpness,lvl:5}]} 1
```

## Usage

```ts
import { check, complete, highlight, render } from '@getblockkit/lang'
```

### Variables and dialect

These functions take what your commands can use. The language ships none of it, so you build it from your own data, such as a shop's metafield definitions.

`variables` lists the paths that exist:

```ts
import type { Dialect, Variable } from '@getblockkit/lang'

const variables: Variable[] = [
  { path: 'player.minecraft_name', label: 'Minecraft name', type: 'single_line_text' },
  { path: 'order.id',              label: 'Order ID',       type: 'single_line_text' },
  { path: 'product.days',          label: 'Days',           type: 'number_integer' },
]
```

A `dialect` tells `render` which values must be one word:

```ts
const dialect: Dialect = {
  // Values that must be one word, because users can write them.
  oneWord: (path) => path.startsWith('player.') || path.startsWith('order.'),
}
```

`render` takes the dialect as its last argument. Leave it out to get no one-word rule.

### Highlighting

`highlight` returns spans covering every character of the source, in order, ready to wrap in coloured elements. A placeholder that is malformed or unknown becomes `invalid` and says why:

```ts
highlight('say { player.minecraft_name } { player.level }', variables)
// [
//   { kind: 'command',     text: 'say',                       start: 0,  end: 3,  message: null },
//   { kind: 'text',        text: ' ',                         start: 3,  end: 4,  message: null },
//   { kind: 'placeholder', text: '{ player.minecraft_name }', start: 4,  end: 29, message: null },
//   { kind: 'text',        text: ' ',                         start: 29, end: 30, message: null },
//   { kind: 'invalid',     text: '{ player.level }',          start: 30, end: 46,
//     message: 'No player variable `level` for { player.level }' },
// ]
```

Span kinds are `command` (the first word), `selector` (`@a`, `@p[distance=..5]`), `number` (`64`, `1.5f`, `~`, `^-2`), `string`, `placeholder`, `text` and `invalid`. Leave out `variables` to flag only malformed placeholders.

### Checking

`check` returns a diagnostic for every placeholder that can't be filled in. Run it when a command is saved; an empty array means the command is valid.

```ts
check('lp user { player.minecraft_name } parent addtemp vip { product.dayz }d', variables)
// [{ start: 53, end: 69, message: 'No product variable `dayz` for { product.dayz }' }]

check('say { stuff.x }', variables)
// [{ start: 4, end: 15, message: 'Unknown namespace `stuff` in { stuff.x }: use player, order or product' }]
```

### Completions

`complete` tells an editor what to suggest while the cursor is inside a placeholder being typed, such as right after a `{` or within `{ player.mi`. Variables whose path starts with what's typed come first, then those that only contain it.

```ts
const source = 'lp user { player.mi'
const completion = complete(source, source.length, variables)
// {
//   start: 8, end: 19, query: 'player.mi',
//   variables: [
//     { path: 'player.minecraft_name', ... },
//     { path: 'player.minecraft_uuid', ... },
//   ],
// }
```

It returns `null` when the cursor isn't in a placeholder or nothing matches. When the user picks a variable, `applyCompletion` replaces the whole placeholder, including any `}` already after the cursor, and returns where the cursor should go:

```ts
applyCompletion(source, completion, completion.variables[0])
// { source: 'lp user { player.minecraft_name }', cursor: 33 }
```

### Rendering

`render` fills the placeholders in from values keyed by path. It never throws; it returns either the command or the first reason it can't be rendered.

```ts
render('lp user { player.minecraft_name } parent addtemp vip { product.days }d', {
  'player.minecraft_name': 'Notch',
  'product.days': '30',
}, dialect)
// { ok: true, command: 'lp user Notch parent addtemp vip 30d' }
```

A render fails when:

| Cause | Example error |
| --- | --- |
| the placeholder is malformed | `Malformed { player. }: write it as { namespace.field }` |
| its path isn't a key of `values` | `Unknown placeholder { player.level }` |
| its value is `null` or `undefined` | `No value for { product.days }` |
| a value contains a line break or other control character | `The value of { shop.motd } has a line break or control character` |
| a value contains whitespace and `dialect.oneWord` returns true for its path | `The value of { player.minecraft_name } has spaces, which would add arguments to the command` |

The last two rules exist because users can set some values themselves. Without them, a name like `Notch op` could add arguments to the command, and a line break could end it and start another. Line breaks are always refused. Whitespace is refused only where your dialect says a value must be one word, so mark every value users can write. A missing key and a `null` value are told apart on purpose: a missing key means the variable doesn't exist, while `null` means it exists but has no value this time.

### Tokens

`tokenize` is the lexer the other functions are built on. Use it directly to build your own tooling.

```ts
tokenize('give @p diamond 64')
// [
//   { kind: 'command',  text: 'give',      start: 0,  end: 4 },
//   { kind: 'text',     text: ' ',         start: 4,  end: 5 },
//   { kind: 'selector', text: '@p',        start: 5,  end: 7 },
//   { kind: 'text',     text: ' diamond ', start: 7,  end: 16 },
//   { kind: 'number',   text: '64',        start: 16, end: 18 },
// ]
```

Placeholder tokens also have `path` and `error`, exactly one of which is set. Since which commands a server has depends on its plugins, the rest of the command is lexed loosely, by how it looks rather than against a grammar.

## API reference

### Functions

| Function | Returns | Purpose |
| --- | --- | --- |
| `tokenize(source)` | `Token[]` | Cuts a command into tokens that cover every character |
| `highlight(source, variables?)` | `HighlightSpan[]` | Spans to colour, with unknown placeholders marked `invalid` |
| `check(source, variables)` | `Diagnostic[]` | Problems with placeholders, to validate a command on save |
| `complete(source, cursor, variables)` | `Completion \| null` | Variables to suggest at the cursor, and the range a pick replaces |
| `applyCompletion(source, completion, variable)` | `{ source, cursor }` | The source with a picked completion inserted |
| `render(source, values, dialect?)` | `RenderResult` | The command with placeholders filled in, or why it can't be |

### Types

`Variable`, `Dialect`, `Token`, `TokenKind`, `TextToken`, `PlaceholderToken`, `HighlightSpan`, `Diagnostic`, `Completion`, `RenderValues` and `RenderResult` are all exported. `StringReader`, the cursor-based reader the lexer uses, is exported too.

## Development

Requires Node 22 or later.

```bash
npm install
npm test               # all tests
npm run test:unit      # one spec per source file
npm run test:integration
npm run typecheck
npm run biome:lint     # lint and format check; biome:lint:fix to fix
```

CI runs Biome, the type check and the tests on every pull request and on pushes to `master`.

## Releasing

Bump `version` in `package.json`, commit, then tag and push:

```bash
git tag v0.3.0
git push origin master v0.3.0
```

Consumers then update the tag in their dependency, e.g. `github:getblockkit/blockkit-lang#v0.3.0`.

## License

[MIT](LICENSE)
