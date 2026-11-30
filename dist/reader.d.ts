/**
 * Reads a string left to right with a cursor, like Brigadier's `StringReader`. Every token keeps
 * the cursor positions it started and ended at, so highlighting, errors and completions can point
 * at the exact characters.
 */
export declare class StringReader {
    readonly source: string;
    cursor: number;
    constructor(source: string, cursor?: number);
    /** Whether `length` more characters are left to read. */
    canRead(length?: number): boolean;
    /** The character `offset` places after the cursor, or `''` past the end. */
    peek(offset?: number): string;
    /** The character before the cursor, or `''` at the start. */
    previous(): string;
    /** Moves past one character. */
    skip(length?: number): void;
    /** Reads characters while `test` holds for each, and returns them. */
    readWhile(test: (char: string) => boolean): string;
}
