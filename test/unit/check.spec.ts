import { describe, expect, it } from 'vitest'
import { check, highlight } from '../../src/check'
import { VARIABLES } from '../fixtures'

describe('check', () => {
	it('accepts known variables and aliases', () => {
		expect(
			check('lp user {player} parent add { player.rank } { product.days }d', VARIABLES),
		).toEqual([])
	})

	it('points at unknown fields, namespaces and malformed placeholders', () => {
		const source = 'x { player.level } {collection.theme} {player.} {Rank} {nope}'
		const diagnostics = check(source, VARIABLES)

		expect(
			diagnostics.map((diagnostic) => {
				return source.slice(diagnostic.start, diagnostic.end)
			}),
		).toEqual(['{ player.level }', '{collection.theme}', '{player.}', '{Rank}', '{nope}'])
		expect(diagnostics[0]?.message).toBe('No player metafield `level` for { player.level }')
		expect(diagnostics[1]?.message).toContain('Unknown namespace `collection`')
		expect(diagnostics[4]?.message).toContain('Unknown placeholder {nope}')
	})
})

describe('highlight', () => {
	it('marks placeholders that are not variables as invalid', () => {
		const spans = highlight('say {player} { player.level }', VARIABLES)

		expect(
			spans.map((span) => {
				return span.kind
			}),
		).toEqual(['command', 'text', 'placeholder', 'text', 'invalid'])
		expect(spans.at(-1)?.message).toContain('level')
	})

	it('without variables, only marks malformed placeholders', () => {
		expect(highlight('say { player.level } {x}').at(-1)?.kind).toBe('invalid')
		expect(highlight('say { player.level }').at(-1)?.kind).toBe('placeholder')
	})
})
