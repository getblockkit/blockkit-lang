import { tokenize } from './lexer';
import { isNamespace, NAMESPACES } from './variables';
/** The namespaces as a sentence, e.g. "player, product, order or shop". */
const NAMESPACE_LIST = `${NAMESPACES.slice(0, -1).join(', ')} or ${NAMESPACES.at(-1)}`;
/** Why `token` can't be filled in from `paths`, or null when it can. */
export function placeholderProblem(token, paths) {
    if (token.error !== null || token.path === null) {
        return token.error;
    }
    if (paths.has(token.path)) {
        return null;
    }
    const [namespace = '', handle = ''] = token.path.split('.');
    if (!isNamespace(namespace)) {
        return `Unknown namespace \`${namespace}\` in ${token.text}: use ${NAMESPACE_LIST}`;
    }
    return `No ${namespace} metafield \`${handle}\` for ${token.text}`;
}
/** The paths of `variables`, to look placeholders up in. */
export function pathsOf(variables) {
    return new Set(variables.map((variable) => {
        return variable.path;
    }));
}
/** Every placeholder in `tokens` that is malformed or isn't one of `variables`, in order. */
function diagnose(tokens, variables) {
    const paths = pathsOf(variables);
    const diagnostics = [];
    for (const token of tokens) {
        if (token.kind !== 'placeholder') {
            continue;
        }
        const message = placeholderProblem(token, paths);
        if (message !== null) {
            diagnostics.push({ start: token.start, end: token.end, message });
        }
    }
    return diagnostics;
}
/** Every placeholder in `source` that is malformed or isn't one of `variables`, in order. */
export function check(source, variables) {
    return diagnose(tokenize(source), variables);
}
/**
 * `source` as spans to colour, covering every character in order. A placeholder that is
 * malformed, or isn't one of `variables` when they're given, is `invalid`.
 */
export function highlight(source, variables) {
    const paths = variables ? pathsOf(variables) : null;
    return tokenize(source).map((token) => {
        const span = { kind: token.kind, start: token.start, end: token.end, text: token.text };
        if (token.kind !== 'placeholder') {
            return { ...span, message: null };
        }
        const message = paths ? placeholderProblem(token, paths) : token.error;
        return message === null ? { ...span, message } : { ...span, kind: 'invalid', message };
    });
}
