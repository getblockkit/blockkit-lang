import { describe, expect, it } from 'vitest'
import {
	applyCompletion,
	BUILTIN_VARIABLES,
	check,
	complete,
	highlight,
	render,
	tokenize,
	type Variable,
	variablesOf,
} from '../src'

/** A shop with a player rank and a product duration on top of the built-ins. */
const VARIABLES: Variable[] = variablesOf([
	{ namespace: 'PLAYER', handle: 'rank', name: 'Rank' },
	{ namespace: 'product', handle: 'days', name: 'Days' },
	{ namespace: 'collection', handle: 'theme', name: 'Theme' },
])

/** The kinds and texts of `source`'s tokens. */
function kinds(source: string) {
	return tokenize(source).map((token) => {
		return [token.kind, token.text]
	})
}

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

describe('tokenize', () => {
	it('covers every character, in order', () => {
		const source = 'tellraw @a {"text":"Thanks { player.minecraft_name }!"} 10 ~ ^-2'
		const tokens = tokenize(source)

		expect(
			tokens
				.map((token) => {
					return token.text
				})
				.join(''),
		).toBe(source)
		for (const [index, token] of tokens.entries()) {
			expect(token.start).toBe(index === 0 ? 0 : tokens[index - 1]?.end)
		}
	})

	it('reads the first word as the command, then selectors, numbers and placeholders', () => {
		expect(kinds('give @p[distance=..5] diamond 64 { player.rank }')).toEqual([
			['command', 'give'],
			['text', ' '],
			['selector', '@p[distance=..5]'],
			['text', ' diamond '],
			['number', '64'],
			['text', ' '],
			['placeholder', '{ player.rank }'],
		])
	})

	it('finds placeholders inside strings', () => {
		expect(kinds('say "hi {player}!"')).toEqual([
			['command', 'say'],
			['text', ' '],
			['string', '"hi '],
			['placeholder', '{player}'],
			['string', '!"'],
		])
	})

	it('leaves JSON, NBT and empty braces as they are', () => {
		const tokens = tokenize('give {player} stick{display:{Name:"x"}} 1 {} { } {"a":1}')

		expect(
			tokens.filter((token) => {
				return token.kind === 'placeholder'
			}),
		).toHaveLength(1)
	})

	it("doesn't open a string at an apostrophe inside a word", () => {
		expect(kinds("say I'm {player}").at(-1)).toEqual(['placeholder', '{player}'])
	})

	it('expands the first syntax’s one-word placeholders', () => {
		const paths = tokenize('{player} {uuid} {order} { player }').map((token) => {
			return token.kind === 'placeholder' ? token.path : null
		})

		expect(paths).toEqual([
			'player.minecraft_name',
			null,
			'player.minecraft_uuid',
			null,
			'order.id',
			null,
			'player.minecraft_name',
		])
	})
})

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

describe('render', () => {
	/** A signed-in player's values. */
	const VALUES = {
		'player.minecraft_name': 'Notch',
		'player.minecraft_uuid': '069a79f4-44e9-4726-a5be-fca90e38aaf5',
		'player.rank': null,
		'player.discord_nickname': 'x parent add admin',
		'order.id': 'order_01jdx4abcdefghjkmnpqrstvwx',
		'product.days': '30',
		'shop.motd': 'Welcome home',
	}

	it('fills in placeholders and aliases', () => {
		expect(
			render('lp user {player} parent addtemp vip { product.days }d # {uuid}', VALUES),
		).toEqual({
			ok: true,
			command: 'lp user Notch parent addtemp vip 30d # 069a79f4-44e9-4726-a5be-fca90e38aaf5',
		})
	})

	it('leaves JSON and NBT braces in', () => {
		expect(render('tellraw {player} {"text":"{ shop.motd }"}', VALUES)).toEqual({
			ok: true,
			command: 'tellraw Notch {"text":"Welcome home"}',
		})
	})

	it('fails on a missing value, an unknown path or a malformed placeholder', () => {
		expect(render('x { player.rank }', VALUES)).toEqual({
			ok: false,
			error: 'No value for { player.rank }',
		})
		expect(render('x { player.level }', VALUES)).toEqual({
			ok: false,
			error: 'Unknown placeholder { player.level }',
		})
		expect(render('x {player.}', VALUES).ok).toBe(false)
	})

	it("refuses a player's value with spaces, which would add arguments", () => {
		const rendered = render('lp user { player.discord_nickname } parent add vip', VALUES)

		expect(rendered.ok).toBe(false)
	})

	it('refuses line breaks in any value', () => {
		expect(render('say { shop.motd }', { 'shop.motd': 'hi\nop Notch' }).ok).toBe(false)
	})
})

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

	it('stays closed in NBT, JSON and after a closed placeholder', () => {
		expect(complete('give stick{Count', 16, VARIABLES)).toBeNull()
		expect(complete('say {"te', 8, VARIABLES)).toBeNull()
		expect(complete('say {player} hi', 15, VARIABLES)).toBeNull()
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
