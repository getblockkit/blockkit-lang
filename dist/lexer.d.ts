/** The kinds of tokens a command is cut into. */
export type TokenKind = 'command' | 'placeholder' | 'selector' | 'number' | 'string' | 'text';
/** A run of characters of one kind, `source.slice(start, end)`. */
export type TextToken = {
    kind: Exclude<TokenKind, 'placeholder'>;
    start: number;
    end: number;
    text: string;
};
/** A `{ ... }` placeholder: its path when it's well formed, or why it isn't. */
export type PlaceholderToken = {
    kind: 'placeholder';
    start: number;
    end: number;
    text: string;
    /** `<namespace>.<handle>`, with a one-word alias such as `{player}` already expanded. */
    path: string | null;
    /** Why the placeholder can't be read; null when `path` is set. */
    error: string | null;
};
export type Token = TextToken | PlaceholderToken;
/**
 * Cuts a command into tokens that cover every character, in order. Placeholders are found
 * everywhere, inside strings too; the rest is lexed loosely, the way a Minecraft command looks
 * (its first word, selectors, numbers and quoted strings), since which commands a server has
 * depends on its plugins.
 */
export declare function tokenize(source: string): Token[];
