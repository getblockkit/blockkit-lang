import { type PlaceholderToken, type Token } from './lexer';
import { type Variable } from './variables';
/** A problem with part of a command, `source.slice(start, end)`. */
export type Diagnostic = {
    start: number;
    end: number;
    message: string;
};
/** Why `token` can't be filled in from `paths`, or null when it can. */
export declare function placeholderProblem(token: PlaceholderToken, paths: ReadonlySet<string>): string | null;
/** The paths of `variables`, to look placeholders up in. */
export declare function pathsOf(variables: readonly Variable[]): Set<string>;
/** Every placeholder in `source` that is malformed or isn't one of `variables`, in order. */
export declare function check(source: string, variables: readonly Variable[]): Diagnostic[];
/** A token to colour: its kind, or `invalid` for a placeholder that can't be filled in. */
export type HighlightSpan = {
    kind: Token['kind'] | 'invalid';
    start: number;
    end: number;
    text: string;
    /** Why an `invalid` span is; null otherwise. */
    message: string | null;
};
/**
 * `source` as spans to colour, covering every character in order. A placeholder that is
 * malformed, or isn't one of `variables` when they're given, is `invalid`.
 */
export declare function highlight(source: string, variables?: readonly Variable[]): HighlightSpan[];
