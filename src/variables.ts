/** A value a command can use, written `{ <path> }`. */
export type Variable = {
	/** `<namespace>.<handle>`, e.g. `player.name`. */
	path: string
	/** What it is, e.g. "Name". */
	label: string
	/** Its type, e.g. `single_line_text`, when known. */
	type?: string
}

/**
 * What a consumer adds to rendering. The language knows no namespaces or variables of its own:
 * which paths exist and which values must be one word are up to whoever uses it.
 */
export type Dialect = {
	/**
	 * Whether the value of `path` must be one word, e.g. because users can write it and a space
	 * would let them add arguments to the command. No value must be, when left out.
	 */
	oneWord?: (path: string) => boolean
}
