/** A value a command can use, written `{ <path> }`. */
export type Variable = {
	/** `<namespace>.<handle>`, e.g. `player.name`. */
	path: string
	/** What it is, e.g. "Name". */
	label: string
	/** Its type, e.g. `single_line_text`, when known. */
	type?: string
}
