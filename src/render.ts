import { tokenize } from './lexer'
import type { Dialect } from './variables'

/** A line break or other control character, which would end or garble an RCON command. */
const CONTROL_CHAR_REGEX = /\p{Cc}/u

/** Any whitespace character. */
const WHITESPACE_REGEX = /\s/

/** A command with its placeholders filled in, or why it can't be. */
export type RenderResult = { ok: true; command: string } | { ok: false; error: string }

/**
 * Values to fill placeholders with, by path. A path that's missing isn't known; one that's null
 * is known but has no value this time.
 */
export type RenderValues = Readonly<Record<string, string | null>>

/** Why `value` can't go into a command in place of `{ path }`, or null when it can. */
function valueProblem(path: string, value: string, dialect: Dialect): string | null {
	if (CONTROL_CHAR_REGEX.test(value)) {
		return `The value of { ${path} } has a line break or control character`
	}

	if (dialect.oneWord?.(path) && WHITESPACE_REGEX.test(value)) {
		return `The value of { ${path} } has spaces, which would add arguments to the command`
	}
	return null
}

/**
 * `source` with its placeholders filled in from `values`, or the first reason one can't be. A
 * command is never sent with a placeholder left in, a line break, or a space in a value that
 * `dialect` says must be one word.
 */
export function render(source: string, values: RenderValues, dialect: Dialect = {}): RenderResult {
	let command = ''

	for (const token of tokenize(source)) {
		if (token.kind !== 'placeholder') {
			command += token.text
			continue
		}
		if (token.path === null) {
			return { ok: false, error: token.error ?? `Malformed ${token.text}` }
		}
		if (!Object.hasOwn(values, token.path)) {
			return { ok: false, error: `Unknown placeholder { ${token.path} }` }
		}

		const value = values[token.path]
		if (value === null || value === undefined) {
			return { ok: false, error: `No value for { ${token.path} }` }
		}

		const problem = valueProblem(token.path, value, dialect)
		if (problem !== null) {
			return { ok: false, error: problem }
		}
		command += value
	}

	return { ok: true, command }
}
