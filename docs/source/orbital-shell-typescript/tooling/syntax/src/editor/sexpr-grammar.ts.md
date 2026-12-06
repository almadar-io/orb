## What this file is for
Lines: 1-41
This module generates a TextMate injection grammar for s-expression highlighting inside .orb files. The operator names come from the std package, which is the single source of truth, so a new operator is highlighted after a rebuild with no manual grammar work. It imports OPERATOR_NAMES and OPERATORS and the types OperatorMeta and OperatorCategory from @almadar/std.

TmRule is a private interface with a scope name and a match pattern. TmInjectionGrammar is exported and has the scope name, an injection selector and the list of rules. An injection grammar adds rules into another grammar's scopes, here the JSON grammar used for .orb.

## Scopes and grouping
Lines: 42-106
CATEGORY_SCOPES is a Record from string to string mapping each operator category, such as arithmetic, comparison, logic, control, effect, collection and the std families like math, string, array, time and vec, to a TextMate scope name. escapeRegex escapes special characters.

groupOperatorsByScope builds a Map from scope to a list of names. For each name in OPERATOR_NAMES it looks up the metadata, which may be undefined, defaults the category to effect and the scope to a generic one, then pushes the name into the group, creating the array if absent. The non-null assertion after groups.get is safe because the line before ensures the key exists.

## Generating the grammar
Lines: 107-166
generateSExprGrammar creates one rule per scope. Names are sorted longest first, escaped and joined into an alternation. The pattern uses lookbehind and lookahead for a double quote, because in .orb JSON an operator is a string inside the array. Three more rules follow: bindings that start with an at sign and entity, payload, context or config, events in upper case with at least three characters, and the fixed list of UI slot names. The result has the scope source.orb.sexpr-injection and the selector L colon source.orb minus comment, which means it takes priority and skips comments.

## Helpers
Lines: 167-201
generateSExprGrammarJson formats the grammar as JSON. getOperatorNames returns a copy of the names, so a caller cannot change the registry. getOperatorsByCategory builds a Record of category to names for editors that group completions. The editor index file re-exports these functions, and the build-grammars script writes the JSON output.

```mermaid
flowchart LR
A[OPERATOR_NAMES] --> B[groupOperatorsByScope]
C[CATEGORY_SCOPES] --> B
B --> D[generateSExprGrammar]
D --> E[JSON output]
```
