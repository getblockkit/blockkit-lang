import { tokenize } from './lexer';
import { ONE_WORD_NAMESPACES } from './variables';
/** A line break or other control character, which would end or garble an RCON command. */
const CONTROL_CHAR_REGEX = /\p{Cc}/u;
/** Any whitespace character. */
const WHITESPACE_REGEX = /\s/;
/** Why `value` can't go into a command in place of `{ path }`, or null when it can. */
function valueProblem(path, value) {
    if (CONTROL_CHAR_REGEX.test(value)) {
        return `The value of { ${path} } has a line break or control character`;
    }
    const [namespace = ''] = path.split('.');
    if (ONE_WORD_NAMESPACES.has(namespace) && WHITESPACE_REGEX.test(value)) {
        return `The value of { ${path} } has spaces, which would add arguments to the command`;
    }
    return null;
}
/**
 * `source` with its placeholders filled in from `values`, or the first reason one can't be. A
 * command is never sent with a placeholder left in, or with a value that could change what it does.
 */
export function render(source, values) {
    let command = '';
    for (const token of tokenize(source)) {
        if (token.kind !== 'placeholder') {
            command += token.text;
            continue;
        }
        if (token.path === null) {
            return { ok: false, error: token.error ?? `Malformed ${token.text}` };
        }
        if (!Object.hasOwn(values, token.path)) {
            return { ok: false, error: `Unknown placeholder { ${token.path} }` };
        }
        const value = values[token.path];
        if (value === null || value === undefined) {
            return { ok: false, error: `No value for { ${token.path} }` };
        }
        const problem = valueProblem(token.path, value);
        if (problem !== null) {
            return { ok: false, error: problem };
        }
        command += value;
    }
    return { ok: true, command };
}
