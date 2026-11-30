import { tokenize } from './lexer'

/** A command with its placeholders filled in, or why it can't be. */
export type RenderResult = { ok: true; command: string } | { ok: false; error: string }

/**
 * Values to fill placeholders with, by path. A path that's missing isn't known; one that's null
 * is known but has no value this time.
 */
export type RenderValues = Readonly<Record<string, string | null>>

/**
 * `source` with its placeholders filled in from `values`, each value as it is, or the first
 * reason one can't be. A command is never sent with a placeholder left in.
 */
export function render(source: string, values: RenderValues): RenderResult {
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
		command += value
	}

	return { ok: true, command }
}
