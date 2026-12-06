## What this file is for
Lines: 1-13
This module is the Prism.js language definition for .orb files, which are JSON. It is driven by the tokens.json registry, generated from the std package and the core patterns, so operators and patterns the registry does not know are shown with error or warning colors. It imports the token data and regular expression helpers from the shared module, and the multilingual word functions from the i18n module, both defined elsewhere.

## Building the word lists
Lines: 14-70
buildOrbWords makes every list English plus its Arabic and Slovenian spellings, so one grammar highlights a document in any of the three languages. Pattern and behavior names stay English because the renderer never translates them. It builds operators by namespace, effects, structural keys, field types, persistence kinds, UI slots and sigil roots. For each list it builds an anchored regular expression that matches a whole quoted string. The u flag makes the pattern Unicode-aware, which Arabic text needs. A conditional expression leaves the pattern and behavior patterns null when their lists are empty. The function returns one object with all lists and patterns.

orbWords is a module variable typed with ReturnType of the builder. The function words fills it with the nullish assignment operator on first call. The comment says it must be lazy because the native language packs have to be installed first.

## Registering the language
Lines: 65-160
registerOrbLanguage takes a Prism object and reads the words. It looks up the JSON language that Prism already has. If it is missing, it warns and returns, since .orb extends JSON. It then builds an inside grammar for strings: a Record from token name to a regular expression. The order is a numbered list in which the first match wins: bindings, effects, namespace operators, events, UI slots, structural keys, field types, persistence kinds, pattern names, behavior names and unknown namespaced operators. Rules are added only when the list is not empty.

The new language is an object that spreads the JSON grammar and then replaces the property and string tokens with copies that carry the inside grammar. Each copy spreads the old token if it is an object, or wraps a bare regular expression in an object with a pattern key, so both forms of Prism token work. No Prism hooks are used, so it stays compatible with refractor.

```mermaid
flowchart LR
A[Prism json] --> B[orbInside rules]
B --> C[property tokens]
B --> D[string tokens]
C --> E[Prism orb]
D --> E
```

## Classifying and checking names
Lines: 161-197
classifyOrbToken takes a quoted string and returns a category name by testing the same patterns in order: binding, effect, each namespace, event, slot, structural, field type, persistence, pattern, behavior, and otherwise string. It is for Monaco and other consumers without Prism. isRegisteredOperator and isRegisteredPattern test membership in two Sets from the shared module. The package index re-exports these four functions, and the refractor wrapper calls registerOrbLanguage.
