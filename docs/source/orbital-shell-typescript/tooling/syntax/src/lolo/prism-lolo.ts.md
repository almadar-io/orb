## What this file is for
Lines: 1-35
This module is the Prism.js language definition for .lolo. The header describes .lolo as a Lisp-surface language that lowers to .orb JSON, with a Haskell-inspired highlighting style: declaration keywords, PascalCase constructors, a function arrow and s-expression operators. Token classification is driven by tokens.json, the same registry as the .orb highlighter. It also lists the token order, in which the first match wins.

The imports are the tokens object and pattern builders from the shared module, and the multilingual word functions from the i18n module, both defined elsewhere.

## Building the word lists
Lines: 36-70
buildLoloWords returns an object with four parts. effectList is the effect operator names expanded to all languages. operatorNamespaces is a Record of namespace to expanded names, skipping the effect namespace since effects are already covered. Pattern names and behavior names are opaque identifiers that the renderer never translates, so they stay English only. The pattern becomes a Unicode word pattern, and the behavior pattern is a regular expression built from an alternation.

loloWords is a module variable typed with ReturnType of the builder, which derives a type from a function's return. The function words uses the nullish assignment operator to build it once on first use. The comment says it must be lazy because it needs the native packs installed, so building at import time would fail.

## The grammar
Lines: 71-196
buildLoloGrammar returns a Record that Prism reads as a grammar object. Namespaced operators produce one token class per namespace so themes can color each differently. An unknown operator pattern flags namespaced names that are not in the registry as errors.

The object is a numbered list in priority order. They are the block comment and line comments, both greedy, strings with inner behavior and pattern tokens, binding sigils using Unicode property escapes, dotted references, events, declaration keywords, effects, the namespace tokens through a spread, unknown operators, types, persistence words, categories, constructors, arrows, numbers, booleans, null, modifiers and punctuation. Where a rule needs the native word lists it calls the multilingual helpers. Conditional spreads include rules only if their lists are not empty. A greedy pattern means a match that starts earlier cannot be split by a later rule.

```mermaid
flowchart LR
A[tokens.json] --> B[buildLoloWords]
B --> C[buildLoloGrammar]
C --> D[Prism languages lolo]
```

## Registering and classifying
Lines: 197-242
registerLoloLanguage takes a Prism object typed as a Record of string to unknown, reads its languages entry and assigns the built grammar under the name lolo. The casts are used because the Prism type comes from a library the package does not import.

classifyLoloToken takes a bare token and returns a category name. It tests anchored patterns in the same priority as the grammar: binding, reference, event, keyword, effect, each namespace, type, persistence, category, constructor, pattern, behavior, and otherwise identifier. It is meant for Monaco and other consumers that are not Prism. The file ends by re-exporting escapeRegex and wordsToPattern. The refractor wrapper and the package index use these exports.
