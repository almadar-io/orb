## What this file is for
Lines: 1-33

This is an ESLint rule module in the shell-web lint tooling. It forbids hardcoded Tailwind palette colors in class strings, so that every theme, light or dark, stays readable. The file starts with "use strict" and a doc comment explaining the motivation: components must use theme tokens such as text-foreground or bg-card, never text-white or bg-gray-800.

Three regular expressions are built from two string constants. PALETTE_NAMES lists palette families and COLOR_UTILITIES lists utility prefixes. PALETTE_RE matches a utility, a palette name and a shade number with an optional opacity. WHITE_BLACK_RE matches white and black. ARBITRARY_COLOR_RE matches bracketed raw color values such as a hex or rgb call. A regular expression built with the RegExp constructor and a template literal lets one list of words feed several patterns.

```mermaid
flowchart LR
A[PALETTE_NAMES] --> C[PALETTE_RE]
B[COLOR_UTILITIES] --> C
B --> D[WHITE_BLACK_RE]
E[ARBITRARY_COLOR_RE] --> F[findHardcodedToken]
C --> F
D --> F
```

## Suggestions and token search
Lines: 34-76

SUGGESTIONS is a plain object that maps a few common offending classes to the theme token that should replace them. It is a lookup table, not logic.

findHardcodedToken splits a class string on whitespace and examines each raw token. It strips variant prefixes by slicing after the last colon, so hover and dark variants are judged by their base class. It also strips a leading exclamation mark, the important modifier. It returns the first token that matches one of the three patterns, or null. Returning an object or null is the usual way in JavaScript to say found or not found.

checkClassString calls that search and, on a hit, calls context.report with a messageId and a data object. The message template, defined later in meta, fills in the token and the suggestion. When no suggestion exists a different message id is used.

## Which strings are inspected
Lines: 78-104

isClassNameAttribute checks that a node is a JSX attribute named className or class. CLASS_HELPERS is a Set of the names cn, clsx, twMerge and cva, the helper functions that build class strings.

The exported object has the two parts every ESLint rule has. The meta field describes the rule: type problem, a docs description, two message templates with double-brace placeholders, and an empty schema meaning the rule takes no options.

## The create function and tree walk
Lines: 105-154

create receives the rule context and returns an object of visitor methods keyed by AST node type. ESLint calls each method when it meets a node of that type, which is the visitor pattern.

inspectString only checks values whose type is string. walk is a recursive function that handles a Literal node, a TemplateLiteral (checking each quasi, then walking the embedded expressions), and otherwise loops over the node's keys to visit children. It skips parent, loc and range to avoid cycles and noise. It returns early at calls to the class helpers, because the CallExpression visitor reports those arguments itself and this avoids double reports.

The JSXAttribute visitor handles a plain literal value directly, and walks the expression inside a JSXExpressionContainer. The CallExpression visitor walks every argument of a cn, clsx, twMerge or cva call.

```mermaid
flowchart LR
A[JSXAttribute] --> W[walk]
B[CallExpression] --> W
W --> I[inspectString]
I --> C[checkClassString]
C --> R[context.report]
```

## How the rest of the package uses it
Lines: 154-154

The module exports the rule object with module.exports. The eslint tooling package presumably registers it by name in its plugin index, which is defined elsewhere, and the shell-web package then enables it in its lint config.
