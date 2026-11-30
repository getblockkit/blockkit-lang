import { describe, expect, it } from 'vitest'
import { render } from '../../src/render'
import { DIALECT } from '../fixtures'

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

	it('fills in placeholders', () => {
		expect(
			render(
				'lp user { player.minecraft_name } parent addtemp vip { product.days }d # { player.minecraft_uuid }',
				VALUES,
				DIALECT,
			),
		).toEqual({
			ok: true,
			command: 'lp user Notch parent addtemp vip 30d # 069a79f4-44e9-4726-a5be-fca90e38aaf5',
		})
	})

	it('leaves JSON and NBT braces in', () => {
		expect(
			render('tellraw { player.minecraft_name } {"text":"{ shop.motd }"}', VALUES, DIALECT),
		).toEqual({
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

	it('refuses spaces in a value the dialect keeps to one word', () => {
		const command = 'lp user { player.discord_nickname } parent add vip'

		expect(render(command, VALUES, DIALECT)).toEqual({
			ok: false,
			error:
				'The value of { player.discord_nickname } has spaces, which would add arguments to the command',
		})
		expect(render('say { shop.motd }', VALUES, DIALECT).ok).toBe(true)
		expect(render(command, VALUES).ok).toBe(true)
	})

	it('refuses line breaks in any value', () => {
		expect(render('say { shop.motd }', { 'shop.motd': 'hi\nop Notch' }).ok).toBe(false)
	})
})
