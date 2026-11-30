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

	it('fills in placeholders', () => {
		expect(
			render(
				'lp user { player.minecraft_name } parent addtemp vip { product.days }d # { player.minecraft_uuid }',
				VALUES,
			),
		).toEqual({
			ok: true,
			command: 'lp user Notch parent addtemp vip 30d # 069a79f4-44e9-4726-a5be-fca90e38aaf5',
		})
	})

	it('leaves JSON and NBT braces in', () => {
		expect(render('tellraw { player.minecraft_name } {"text":"{ shop.motd }"}', VALUES)).toEqual({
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

	it('puts values in as they are, spaces and line breaks included', () => {
		expect(render('lp user { player.discord_nickname } parent add vip', VALUES)).toEqual({
			ok: true,
			command: 'lp user x parent add admin parent add vip',
		})
		expect(render('say { shop.motd }', { 'shop.motd': 'hi\nthere' })).toEqual({
			ok: true,
			command: 'say hi\nthere',
		})
	})
})
