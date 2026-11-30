import { type PlaceholderToken, type Token, tokenize } from './lexer'
import type { Variable } from './variables'

/** A problem with part of a command, `source.slice(start, end)`. */
export type Diagnostic = {
	start: number
	end: number
	message: string
}

/** The namespace of `path`, the part before its first `.`. */
function namespaceOf(path: string): string {
	const dot = path.indexOf('.')
	return dot === -1 ? path : path.slice(0, dot)
}

/** `items` as a sentence, e.g. "player, product or order". */
function listOf(items: readonly string[]): string {
	return items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} or ${items.at(-1)}`
}

/** Why `token` can't be filled in from `paths`, or null when it can. */
export function placeholderProblem(
	token: PlaceholderToken,
	paths: ReadonlySet<string>,
): string | null {
	if (token.error !== null || token.path === null) {
		return token.error
	}
	if (paths.has(token.path)) {
		return null
	}

	const namespace = namespaceOf(token.path)
	const handle = token.path.slice(namespace.length + 1)
	const namespaces = [...new Set([...paths].map(namespaceOf))]
	if (!namespaces.includes(namespace)) {
		const known = namespaces.length > 0 ? `: use ${listOf(namespaces)}` : ''
		return `Unknown namespace \`${namespace}\` in ${token.text}${known}`
	}
	return `No ${namespace} variable \`${handle}\` for ${token.text}`
}

/** The paths of `variables`, to look placeholders up in. */
export function pathsOf(variables: readonly Variable[]): Set<string> {
	return new Set(
		variables.map((variable) => {
			return variable.path
		}),
	)
}

/** Every placeholder in `tokens` that is malformed or isn't one of `variables`, in order. */
function diagnose(tokens: readonly Token[], variables: readonly Variable[]): Diagnostic[] {
	const paths = pathsOf(variables)
	const diagnostics: Diagnostic[] = []
	for (const token of tokens) {
		if (token.kind !== 'placeholder') {
			continue
		}
		const message = placeholderProblem(token, paths)
		if (message !== null) {
			diagnostics.push({ start: token.start, end: token.end, message })
		}
	}
	return diagnostics
}

/** Every placeholder in `source` that is malformed or isn't one of `variables`, in order. */
export function check(source: string, variables: readonly Variable[]): Diagnostic[] {
	return diagnose(tokenize(source), variables)
}

/** A token to colour: its kind, or `invalid` for a placeholder that can't be filled in. */
export type HighlightSpan = {
	kind: Token['kind'] | 'invalid'
	start: number
	end: number
	text: string
	/** Why an `invalid` span is; null otherwise. */
	message: string | null
}

/**
 * `source` as spans to colour, covering every character in order. A placeholder that is
 * malformed, or isn't one of `variables` when they're given, is `invalid`.
 */
export function highlight(source: string, variables?: readonly Variable[]): HighlightSpan[] {
	const paths = variables ? pathsOf(variables) : null

	return tokenize(source).map((token) => {
		const span = { kind: token.kind, start: token.start, end: token.end, text: token.text }
		if (token.kind !== 'placeholder') {
			return { ...span, message: null }
		}

		const message = paths ? placeholderProblem(token, paths) : token.error
		return message === null ? { ...span, message } : { ...span, kind: 'invalid', message }
	})
}
