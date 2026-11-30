import { StringReader } from './reader'
import { ALIASES } from './variables'

/** Any whitespace character. */
const WHITESPACE_REGEX = /\s/

/** Where a word ends: whitespace, a quote or the start of a placeholder. */
const WORD_END_REGEX = /[\s"'{]/

/** What can come right before a quote that opens a string: the start, whitespace or JSON/NBT punctuation. */
const STRING_OPENER_REGEX = /^$|[\s{[,:=(]/

/** A target selector, e.g. `@a` or `@p[distance=..5]`. */
const SELECTOR_REGEX = /^@[aenprs](?:\[|$)/

/** A number, with an optional NBT suffix, or a relative (`~`) or local (`^`) coordinate. */
const NUMBER_REGEX = /^(?:[~^](?:-?\d+(?:\.\d+)?)?|-?\d+(?:\.\d+)?[bdfls]?)$/i

/**
 * What a placeholder may hold. Braces around anything else, e.g. `{"text":"hi"}` or
 * `{Count:1b}`, are JSON or NBT, not placeholders.
 */
const PLACEHOLDER_CHARS_REGEX = /^[\w. \t-]+$/

/** A well-formed placeholder's inside: a namespace and a handle, or one alias, padded with spaces. */
const PLACEHOLDER_REGEX = /^[ \t]*([a-z][a-z0-9_]*)(?:\.([a-z0-9_]+))?[ \t]*$/

/** The kinds of tokens a command is cut into. */
export type TokenKind = 'command' | 'placeholder' | 'selector' | 'number' | 'string' | 'text'

/** A run of characters of one kind, `source.slice(start, end)`. */
export type TextToken = {
	kind: Exclude<TokenKind, 'placeholder'>
	start: number
	end: number
	text: string
}

/** A `{ ... }` placeholder: its path when it's well formed, or why it isn't. */
export type PlaceholderToken = {
	kind: 'placeholder'
	start: number
	end: number
	text: string
	/** `<namespace>.<handle>`, with a one-word alias such as `{player}` already expanded. */
	path: string | null
	/** Why the placeholder can't be read; null when `path` is set. */
	error: string | null
}

export type Token = TextToken | PlaceholderToken

/** How a malformed placeholder should be written. */
const PLACEHOLDER_HINT = 'write it as { namespace.field }, e.g. { player.minecraft_name }'

/**
 * The placeholder that starts at the reader's `{`, moving the reader past it, or null (and the
 * reader where it was) when the braces hold JSON, NBT or nothing.
 */
function readPlaceholder(reader: StringReader): PlaceholderToken | null {
	const { source } = reader
	const start = reader.cursor
	const close = source.indexOf('}', start + 1)
	const nextOpen = source.indexOf('{', start + 1)
	if (close === -1 || (nextOpen !== -1 && nextOpen < close)) {
		return null
	}

	const inside = source.slice(start + 1, close)
	if (inside.trim() === '' || !PLACEHOLDER_CHARS_REGEX.test(inside)) {
		return null
	}

	reader.cursor = close + 1
	const token = { kind: 'placeholder', start, end: close + 1, text: source.slice(start, close + 1) }
	const match = PLACEHOLDER_REGEX.exec(inside)
	const [, namespace, handle] = match ?? []
	if (!namespace) {
		return {
			...token,
			kind: 'placeholder',
			path: null,
			error: `Malformed ${token.text}: ${PLACEHOLDER_HINT}`,
		}
	}
	if (handle) {
		return { ...token, kind: 'placeholder', path: `${namespace}.${handle}`, error: null }
	}

	const alias = ALIASES[namespace]
	if (alias) {
		return { ...token, kind: 'placeholder', path: alias, error: null }
	}
	return {
		...token,
		kind: 'placeholder',
		path: null,
		error: `Unknown placeholder ${token.text}: ${PLACEHOLDER_HINT}`,
	}
}

/** The kind of a word outside strings, `first` when it's the command's first word. */
function wordKind(word: string, first: boolean): TextToken['kind'] {
	if (first) {
		return 'command'
	}
	if (SELECTOR_REGEX.test(word)) {
		return 'selector'
	}
	if (NUMBER_REGEX.test(word)) {
		return 'number'
	}
	return 'text'
}

/**
 * Cuts a command into tokens that cover every character, in order. Placeholders are found
 * everywhere, inside strings too; the rest is lexed loosely, the way a Minecraft command looks
 * (its first word, selectors, numbers and quoted strings), since which commands a server has
 * depends on its plugins.
 */
export function tokenize(source: string): Token[] {
	const reader = new StringReader(source)
	const tokens: Token[] = []
	let quote: string | null = null
	let sawWord = false

	function push(kind: TextToken['kind'], start: number) {
		const last = tokens.at(-1)
		if (last && last.kind === kind && (kind === 'text' || kind === 'string')) {
			last.end = reader.cursor
			last.text = source.slice(last.start, last.end)
			return
		}
		tokens.push({ kind, start, end: reader.cursor, text: source.slice(start, reader.cursor) })
	}

	while (reader.canRead()) {
		const start = reader.cursor
		const char = reader.peek()

		if (char === '{') {
			const placeholder = readPlaceholder(reader)
			if (placeholder) {
				tokens.push(placeholder)
				sawWord = true
				continue
			}
			reader.skip()
			push(quote ? 'string' : 'text', start)
			sawWord = true
			continue
		}

		if (quote) {
			reader.skip(char === '\\' ? 2 : 1)
			if (char === quote) {
				quote = null
			}
			push('string', start)
			continue
		}

		if ((char === '"' || char === "'") && STRING_OPENER_REGEX.test(reader.previous())) {
			quote = char
			reader.skip()
			push('string', start)
			sawWord = true
			continue
		}

		if (WHITESPACE_REGEX.test(char)) {
			reader.readWhile((next) => {
				return WHITESPACE_REGEX.test(next)
			})
			push('text', start)
			continue
		}

		const word = reader.readWhile((next) => {
			return !WORD_END_REGEX.test(next)
		})
		if (word === '') {
			// A quote inside a word, e.g. the apostrophe in `I'm`.
			reader.skip()
			push('text', start)
			continue
		}
		push(wordKind(word, !sawWord), start)
		sawWord = true
	}

	return tokens
}
