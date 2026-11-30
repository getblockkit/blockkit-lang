import { describe, expect, it } from 'vitest'
import { tokenize } from '../../src/lexer'

/** The kinds and texts of `source`'s tokens. */
function kinds(source: string) {
	return tokenize(source).map((token) => {
		return [token.kind, token.text]
	})
}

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
