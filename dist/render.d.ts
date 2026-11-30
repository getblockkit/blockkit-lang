/** A command with its placeholders filled in, or why it can't be. */
export type RenderResult = {
    ok: true;
    command: string;
} | {
    ok: false;
    error: string;
};
/**
 * Values to fill placeholders with, by path. A path that's missing isn't known (its metafield
 * definition was deleted); one that's null is known but has no value for this order.
 */
export type RenderValues = Readonly<Record<string, string | null>>;
/**
 * `source` with its placeholders filled in from `values`, or the first reason one can't be. A
 * command is never sent with a placeholder left in, or with a value that could change what it does.
 */
export declare function render(source: string, values: RenderValues): RenderResult;
