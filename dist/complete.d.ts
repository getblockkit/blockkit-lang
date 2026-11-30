import type { Variable } from './variables';
/**
 * Variables to suggest while the cursor is inside a placeholder, like Brigadier's `Suggestions`:
 * picking one replaces `source.slice(start, end)`, the whole placeholder.
 */
export type Completion = {
    /** Where the placeholder's `{` is. */
    start: number;
    /** Where the placeholder ends: after its `}`, or where its path stops when it has none yet. */
    end: number;
    /** What's typed so far, e.g. `player.mine`. */
    query: string;
    /** The variables whose path contains `query`, those starting with it first. */
    variables: Variable[];
};
/**
 * The completion at `cursor` when it's inside a placeholder being written, e.g. right after a
 * `{` or within `{ player.mi }`, or null when it isn't or nothing matches.
 */
export declare function complete(source: string, cursor: number, variables: readonly Variable[]): Completion | null;
/** `source` with `completion`'s placeholder replaced by `variable`'s, and the cursor after it. */
export declare function applyCompletion(source: string, completion: Completion, variable: Variable): {
    source: string;
    cursor: number;
};
