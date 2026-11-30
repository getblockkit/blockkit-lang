import type { Dialect, Variable } from '../src/variables'

/** A consumer's variables: a player's name, UUID and rank, an order's ID and a product duration. */
export const VARIABLES: Variable[] = [
	{ path: 'player.minecraft_name', label: 'Minecraft name' },
	{ path: 'player.minecraft_uuid', label: 'Minecraft UUID' },
	{ path: 'order.id', label: 'Order ID' },
	{ path: 'player.rank', label: 'Rank' },
	{ path: 'product.days', label: 'Days' },
]

/** A consumer's dialect: player and order values kept to one word. */
export const DIALECT: Dialect = {
	oneWord: (path) => {
		return path.startsWith('player.') || path.startsWith('order.')
	},
}
