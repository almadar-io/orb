## What this file is for
Lines: 1-73
This module generates editor grammars for .lolo files. It produces a full TextMate grammar for VS Code, and the highlights query for Zed. All word lists come from the tokens.json file of the syntax package, the same registry the Prism highlighter uses, so keyword, operator and pattern lists never drift by hand. The header says the rule order follows the Prism highlighter and that punctuation, escapes and comments follow the real lolo lexer in another crate.

LoloTokens is an interface of string arrays: effect types, operators by namespace, pattern and behavior names, keywords, primitive types, persistence and scope words, and trait categories. loadLoloTokens caches in a module variable typed as the interface or undefined. It uses createRequire to get a require function in an ES module, resolves the tokens file path, reads and parses it as a Partial of LoloTokens, and fills each missing field with an empty default through the nullish operator. Partial makes every field optional, which is how the code admits the file may be incomplete.

STRING_ESCAPE is built with String.raw, which keeps backslashes as written. escapeRegex escapes special regex characters. wordsToAlternation copies the list, sorts it longest first so a longer word wins over its prefix, escapes each and joins with a bar.

## The TextMate grammar
Lines: 74-203
TmRule is an interface with optional name, match, begin, end and nested patterns, and TmLanguageGrammar adds the schema, name, scope, file types and patterns. generateLoloTmLanguage builds namespace rules from the operator groups, skipping the effect group and empty lists, each with lookbehind and lookahead so a word inside a longer name does not match.

The patterns array is a numbered list in priority order, where the first match wins. They are the block comment, line comments, strings with escapes and behavior and pattern names inside, binding sigils, dotted references, upper snake events, declaration keywords, effects, namespaced operators, a flag for unknown namespaced operators, primitive types, persistence words, trait categories, PascalCase constructors, arrows, numbers, booleans, null, type modifiers and punctuation. Conditional spreads of an array or an empty array add a rule only if its word list is not empty. generateLoloTmLanguageJson serializes the result.

```mermaid
flowchart LR
A[tokens.json] --> B[loadLoloTokens]
B --> C[generateLoloTmLanguage]
B --> D[generateLoloZedHighlights]
```

## Zed highlights
Lines: 204-393
LoloHighlightData describes flat lists for building a tree-sitter query, and getLoloHighlightData returns them from the tokens. anyOfArgs sorts names, quotes them with escaping and joins them on new lines, to be used as arguments to the any-of predicate.

generateLoloZedHighlights returns a large template string that is the highlights.scm file. The comment explains the subtle part: effects, control operators and namespaced calls all parse to the same node shape, so the query first captures every call head as a function and then overrides it with keyword captures guarded by any-of predicates built from the effect, control and logic operator lists. Later patterns win in tree-sitter, so the order matters. Backticks inside the template are escaped. The rest of the query captures comments, keywords, strings, numbers, bindings, events, declaration names, field names, annotation tags, brackets and operators. The build-grammars script, defined elsewhere, writes this text to the Zed extension folder.
