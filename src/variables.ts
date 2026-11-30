/** The kinds of records a command can read values from, as metafield namespaces name them. */
export const NAMESPACES = ['player', 'product', 'order', 'shop'] as const

export type Namespace = (typeof NAMESPACES)[number]

/** A value a command can use, written `{ <path> }`. */
export type Variable = {
	/** `<namespace>.<handle>`, e.g. `player.minecraft_name`. */
	path: string
	/** What it is, e.g. "Minecraft name". */
	label: string
	/** Its metafield type, e.g. `single_line_text` (or the API's `SINGLE_LINE_TEXT`), when known. */
	type?: string
}

/** A metafield definition, as the API returns one; `namespace` in either case. */
export type DefinitionLike = {
	namespace: string
	handle: string
	name: string
	type?: string
}

/**
 * Values every shop's commands can use, whether or not it has their metafield definitions yet:
 * the player's Minecraft profile (filled at sign-in with Microsoft) and the order's ID.
 */
export const BUILTIN_VARIABLES: readonly Variable[] = [
	{ path: 'player.minecraft_name', label: 'Minecraft name', type: 'single_line_text' },
	{ path: 'player.minecraft_uuid', label: 'Minecraft UUID', type: 'single_line_text' },
	{ path: 'order.id', label: 'Order ID', type: 'single_line_text' },
]

/** The one-word placeholders of the first command syntax, and the paths they stand for. */
export const ALIASES: Readonly<Record<string, string>> = {
	player: 'player.minecraft_name',
	uuid: 'player.minecraft_uuid',
	order: 'order.id',
}

/**
 * Namespaces whose values players can write, through their sign-in profiles (e.g. a Discord
 * nickname) or at checkout. Their values must be one word: a space would let a player add
 * arguments to the command.
 */
export const ONE_WORD_NAMESPACES: ReadonlySet<string> = new Set<Namespace>(['player', 'order'])

/** Whether `name` is one of `NAMESPACES`. */
export function isNamespace(name: string): name is Namespace {
	return (NAMESPACES as readonly string[]).includes(name)
}

/**
 * The variables a shop's commands can use: `BUILTIN_VARIABLES`, then one per definition in
 * `NAMESPACES`, each path once. A definition with no `type` gives a variable with none.
 */
export function variablesOf(definitions: readonly DefinitionLike[]): Variable[] {
	const variables = new Map<string, Variable>()
	for (const variable of BUILTIN_VARIABLES) {
		variables.set(variable.path, variable)
	}
	for (const definition of definitions) {
		const namespace = definition.namespace.toLowerCase()
		const path = `${namespace}.${definition.handle}`
		if (isNamespace(namespace) && !variables.has(path)) {
			variables.set(path, { path, label: definition.name, type: definition.type })
		}
	}
	return [...variables.values()]
}
