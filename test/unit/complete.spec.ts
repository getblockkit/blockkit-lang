import { describe, expect, it } from 'vitest'
import { applyCompletion, complete } from '../../src/complete'
import { VARIABLES } from '../fixtures'

describe('complete', () => {
	it('suggests every variable right after a brace', () => {
		const completion = complete('give {', 6, VARIABLES)

		expect(completion).toMatchObject({ start: 5, end: 6, query: '' })
		expect(completion?.variables).toHaveLength(VARIABLES.length)
	})

	it('filters by what is typed, matches at the start first', () => {
		const completion = complete('give { ran }', 10, VARIABLES)

		expect(completion?.end).toBe(12)
		expect(
			completion?.variables.map((variable) => {
				return variable.path
			}),
		).toEqual(['player.rank'])
	})

	it("gives back the caller's own fields on each variable", () => {
		const variables = [{ path: 'player.rank', label: 'Rank', type: 'single_line_text' }]
		const completion = complete('give { ran', 10, variables)

		expect(completion?.variables[0]?.type).toBe('single_line_text')
	})

	it('stays closed in NBT, JSON and after a closed placeholder', () => {
		expect(complete('give stick{Count', 16, VARIABLES)).toBeNull()
		expect(complete('say {"te', 8, VARIABLES)).toBeNull()
		expect(complete('say { player.rank } hi', 21, VARIABLES)).toBeNull()
	})

	it('replaces the whole placeholder with the one picked', () => {
		const source = 'give { pla } diamond'
		const completion = complete(source, 10, VARIABLES)
		const variable = completion?.variables[0]
		if (!(completion && variable)) {
			throw new Error('Expected a completion')
		}

		expect(applyCompletion(source, completion, variable)).toEqual({
			source: 'give { player.minecraft_name } diamond',
			cursor: 30,
		})
	})
})
