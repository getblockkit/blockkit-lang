/** The kinds of records a command can read values from, as metafield namespaces name them. */
export declare const NAMESPACES: readonly ["player", "product", "order", "shop"];
export type Namespace = (typeof NAMESPACES)[number];
/** A value a command can use, written `{ <path> }`. */
export type Variable = {
    /** `<namespace>.<handle>`, e.g. `player.minecraft_name`. */
    path: string;
    /** What it is, e.g. "Minecraft name". */
    label: string;
    /** Its metafield type, e.g. `single_line_text` (or the API's `SINGLE_LINE_TEXT`), when known. */
    type?: string;
};
/** A metafield definition, as the API returns one; `namespace` in either case. */
export type DefinitionLike = {
    namespace: string;
    handle: string;
    name: string;
    type?: string;
};
/**
 * Values every shop's commands can use, whether or not it has their metafield definitions yet:
 * the player's Minecraft profile (filled at sign-in with Microsoft) and the order's ID.
 */
export declare const BUILTIN_VARIABLES: readonly Variable[];
/** The one-word placeholders of the first command syntax, and the paths they stand for. */
export declare const ALIASES: Readonly<Record<string, string>>;
/**
 * Namespaces whose values players can write, through their sign-in profiles (e.g. a Discord
 * nickname) or at checkout. Their values must be one word: a space would let a player add
 * arguments to the command.
 */
export declare const ONE_WORD_NAMESPACES: ReadonlySet<string>;
/** Whether `name` is one of `NAMESPACES`. */
export declare function isNamespace(name: string): name is Namespace;
/**
 * The variables a shop's commands can use: `BUILTIN_VARIABLES`, then one per definition in
 * `NAMESPACES`, each path once. A definition with no `type` gives a variable with none.
 */
export declare function variablesOf(definitions: readonly DefinitionLike[]): Variable[];
