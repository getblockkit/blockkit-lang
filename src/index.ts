export { check, type Diagnostic, type HighlightSpan, highlight } from './check'
export { applyCompletion, type Completion, complete } from './complete'
export {
	type PlaceholderToken,
	type TextToken,
	type Token,
	type TokenKind,
	tokenize,
} from './lexer'
export { StringReader } from './reader'
export { type RenderResult, type RenderValues, render } from './render'
export {
	ALIASES,
	BUILTIN_VARIABLES,
	type DefinitionLike,
	isNamespace,
	NAMESPACES,
	type Namespace,
	ONE_WORD_NAMESPACES,
	type Variable,
	variablesOf,
} from './variables'
