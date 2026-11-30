/** What can be typed between `{` and the cursor while still writing a placeholder. */
const OPEN_PLACEHOLDER_REGEX = /^[ \t]*([a-z0-9_.]*)$/;
/** The rest of the placeholder after the cursor: more of its path, and its `}` if it's there. */
const PLACEHOLDER_REST_REGEX = /^[a-z0-9_.]*(?:[ \t]*\})?/;
/** Whether `variable` matches `query` from its start, of its path or of its handle. */
function startsWithQuery(variable, query) {
    const handle = variable.path.slice(variable.path.indexOf('.') + 1);
    return variable.path.startsWith(query) || handle.startsWith(query);
}
/**
 * The completion at `cursor` when it's inside a placeholder being written, e.g. right after a
 * `{` or within `{ player.mi }`, or null when it isn't or nothing matches.
 */
export function complete(source, cursor, variables) {
    const start = source.lastIndexOf('{', cursor - 1);
    if (start === -1) {
        return null;
    }
    const typed = OPEN_PLACEHOLDER_REGEX.exec(source.slice(start + 1, cursor));
    if (!typed) {
        return null;
    }
    const query = typed[1] ?? '';
    const rest = PLACEHOLDER_REST_REGEX.exec(source.slice(cursor))?.[0] ?? '';
    const matches = variables.filter((variable) => {
        return variable.path.includes(query);
    });
    if (matches.length === 0) {
        return null;
    }
    const first = matches.filter((variable) => {
        return startsWithQuery(variable, query);
    });
    const others = matches.filter((variable) => {
        return !startsWithQuery(variable, query);
    });
    return { start, end: cursor + rest.length, query, variables: [...first, ...others] };
}
/** `source` with `completion`'s placeholder replaced by `variable`'s, and the cursor after it. */
export function applyCompletion(source, completion, variable) {
    const placeholder = `{ ${variable.path} }`;
    return {
        source: source.slice(0, completion.start) + placeholder + source.slice(completion.end),
        cursor: completion.start + placeholder.length,
    };
}
