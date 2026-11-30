import { type Variable, variablesOf } from '../src/variables'

/** A shop with a player rank and a product duration on top of the built-ins. */
export const VARIABLES: Variable[] = variablesOf([
	{ namespace: 'player', handle: 'rank', name: 'Rank' },
	{ namespace: 'product', handle: 'days', name: 'Days' },
	{ namespace: 'collection', handle: 'theme', name: 'Theme' },
])
