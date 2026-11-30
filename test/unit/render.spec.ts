import { describe, expect, it } from 'vitest'
import { render } from '../../src/render'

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
