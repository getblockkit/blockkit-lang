import { describe, expect, it } from 'vitest'
import { applyCompletion, check, complete, highlight, render, variablesOf } from '../../src'
import { VARIABLES } from '../fixtures'

describe('writing a command, then running it', () => {
	it('completes a placeholder that checks clean and renders', () => {
		const typed = 'lp user {'
		const completion = complete(typed, typed.length, VARIABLES)
		const variable = completion?.variables.find((candidate) => {
			return candidate.path === 'player.minecraft_name'
		})
		if (!(completion && variable)) {
			throw new Error('Expected a completion for player.minecraft_name')
		}

		const { source } = applyCompletion(typed, completion, variable)
		const command = `${source} parent add vip`

		expect(check(command, VARIABLES)).toEqual([])
		expect(render(command, { 'player.minecraft_name': 'Notch' })).toEqual({
			ok: true,
			command: 'lp user Notch parent add vip',
		})
	})

	it('accepts and renders every variable a shop gets from its definitions', () => {
		const variables = variablesOf([{ namespace: 'PRODUCT', handle: 'days', name: 'Days' }])
		const command = variables
			.map((variable) => {
				return `{ ${variable.path} }`
			})
			.join(' ')
		const values = Object.fromEntries(
			variables.map((variable) => {
				return [variable.path, 'x']
			}),
		)

		expect(check(command, variables)).toEqual([])
		expect(render(command, values)).toEqual({
			ok: true,
			command: variables
				.map(() => {
					return 'x'
				})
				.join(' '),
		})
	})

	it('flags in the editor the placeholder that would fail to render', () => {
		const command = 'say {player} { player.level }'
		const [diagnostic] = check(command, VARIABLES)

		expect(command.slice(diagnostic?.start, diagnostic?.end)).toBe('{ player.level }')
		expect(highlight(command, VARIABLES).at(-1)?.kind).toBe('invalid')
		expect(render(command, { 'player.minecraft_name': 'Notch' })).toEqual({
			ok: false,
			error: 'Unknown placeholder { player.level }',
		})
	})
})
