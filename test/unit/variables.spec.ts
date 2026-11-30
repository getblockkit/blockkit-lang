import { describe, expect, it } from 'vitest'
import { BUILTIN_VARIABLES, variablesOf } from '../../src/variables'
import { VARIABLES } from '../fixtures'

describe('variablesOf', () => {
	it('puts the built-ins first and skips namespaces commands cannot read', () => {
		expect(
			VARIABLES.map((variable) => {
				return variable.path
			}),
		).toEqual([
			'player.minecraft_name',
			'player.minecraft_uuid',
			'order.id',
			'player.rank',
			'product.days',
		])
	})

	it('keeps a built-in once when the shop has its definition too', () => {
		expect(variablesOf([{ namespace: 'player', handle: 'minecraft_name', name: 'Name' }])).toEqual(
			BUILTIN_VARIABLES,
		)
	})
})
