/**
 * Reads a string left to right with a cursor, like Brigadier's `StringReader`. Every token keeps
 * the cursor positions it started and ended at, so highlighting, errors and completions can point
 * at the exact characters.
 */
export class StringReader {
    source;
    cursor;
    constructor(source, cursor = 0) {
        this.source = source;
        this.cursor = cursor;
    }
    /** Whether `length` more characters are left to read. */
    canRead(length = 1) {
        return this.cursor + length <= this.source.length;
    }
    /** The character `offset` places after the cursor, or `''` past the end. */
    peek(offset = 0) {
        return this.source.charAt(this.cursor + offset);
    }
    /** The character before the cursor, or `''` at the start. */
    previous() {
        return this.source.charAt(this.cursor - 1);
    }
    /** Moves past one character. */
    skip(length = 1) {
        this.cursor = Math.min(this.cursor + length, this.source.length);
    }
    /** Reads characters while `test` holds for each, and returns them. */
    readWhile(test) {
        const start = this.cursor;
        while (this.canRead() && test(this.peek())) {
            this.cursor += 1;
        }
        return this.source.slice(start, this.cursor);
    }
}
