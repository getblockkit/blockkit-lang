import type { Variable } from './variables'

/** What can be typed between `{` and the cursor while still writing a placeholder. */
const OPEN_PLACEHOLDER_REGEX = /^[ \t]*([a-z0-9_.]*)$/

/** The rest of the placeholder after the cursor: more of its path, and its `}` if it's there. */
const PLACEHOLDER_REST_REGEX = /^[a-z0-9_.]*(?:[ \t]*\})?/

/**
 * Variables to suggest while the cursor is inside a placeholder, like Brigadier's `Suggestions`:
 * picking one replaces `source.slice(start, end)`, the whole placeholder.
 */
export type Completion = {
	/** Where the placeholder's `{` is. */
	start: number
	/** Where the placeholder ends: after its `}`, or where its path stops when it has none yet. */
	end: number
	/** What's typed so far, e.g. `player.mine`. */
	query: string
	/** The variables whose path contains `query`, those starting with it first. */
	variables: Variable[]
}

/** Whether `variable` matches `query` from its start, of its path or of its handle. */
function startsWithQuery(variable: Variable, query: string): boolean {
	const handle = variable.path.slice(variable.path.indexOf('.') + 1)
	return variable.path.startsWith(query) || handle.startsWith(query)
}

/**
 * The completion at `cursor` when it's inside a placeholder being written, e.g. right after a
 * `{` or within `{ player.mi }`, or null when it isn't or nothing matches.
 */
export function complete(
	source: string,
	cursor: number,
	variables: readonly Variable[],
): Completion | null {
	const start = source.lastIndexOf('{', cursor - 1)
	if (start === -1) {
		return null
	}

	const typed = OPEN_PLACEHOLDER_REGEX.exec(source.slice(start + 1, cursor))
	if (!typed) {
		return null
	}

	const query = typed[1] ?? ''
	const rest = PLACEHOLDER_REST_REGEX.exec(source.slice(cursor))?.[0] ?? ''
	const matches = variables.filter((variable) => {
		return variable.path.includes(query)
	})
	if (matches.length === 0) {
		return null
	}

	const first = matches.filter((variable) => {
		return startsWithQuery(variable, query)
	})
	const others = matches.filter((variable) => {
		return !startsWithQuery(variable, query)
	})
	return { start, end: cursor + rest.length, query, variables: [...first, ...others] }
}

/** `source` with `completion`'s placeholder replaced by `variable`'s, and the cursor after it. */
export function applyCompletion(
	source: string,
	completion: Completion,
	variable: Variable,
): { source: string; cursor: number } {
	const placeholder = `{ ${variable.path} }`
	return {
		source: source.slice(0, completion.start) + placeholder + source.slice(completion.end),
		cursor: completion.start + placeholder.length,
	}
}
