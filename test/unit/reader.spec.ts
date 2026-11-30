import { describe, expect, it } from 'vitest'
import { StringReader } from '../../src/reader'

describe('StringReader', () => {
	it('peeks ahead and behind without moving, and returns nothing past either end', () => {
		const reader = new StringReader('abc', 1)

		expect(reader.peek()).toBe('b')
		expect(reader.peek(1)).toBe('c')
		expect(reader.peek(2)).toBe('')
		expect(reader.previous()).toBe('a')
		expect(new StringReader('abc').previous()).toBe('')
		expect(reader.cursor).toBe(1)
	})

	it('knows how much is left to read', () => {
		const reader = new StringReader('ab')

		expect(reader.canRead(2)).toBe(true)
		expect(reader.canRead(3)).toBe(false)
	})

	it('skips no further than the end', () => {
		const reader = new StringReader('ab')
		reader.skip(5)

		expect(reader.cursor).toBe(2)
		expect(reader.canRead()).toBe(false)
	})

	it('reads while the test holds and stops at the first miss', () => {
		const reader = new StringReader('64 diamonds')

		expect(
			reader.readWhile((char) => {
				return char >= '0' && char <= '9'
			}),
		).toBe('64')
		expect(reader.cursor).toBe(2)
		expect(
			reader.readWhile((char) => {
				return char === 'x'
			}),
		).toBe('')
	})
})
