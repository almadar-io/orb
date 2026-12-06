## What this file is for
Lines: 1-31
This tiny module adapts the .lolo Prism language to the form refractor expects. Refractor, which react-syntax-highlighter uses, wants a function that receives a Prism instance and registers a language on it. The header gives two usage examples, one with react-syntax-highlighter and one with refractor directly.

It imports registerLoloLanguage from the prism-lolo module. The exported function loloLanguage takes a parameter typed unknown, which is the safe top type, and casts it to a Record of string to unknown before passing it on. The cast is the one place where trust in the host library is stated.

After the function, two properties are assigned: displayName with the string lolo and aliases with an empty string array, cast with as string[] so the empty array has the right element type. In JavaScript a function is an object, so it can carry properties, and TypeScript allows assigning them to a function declaration in the same file. Refractor reads these two properties to name the language and find its aliases.

```mermaid
flowchart LR
A[refractor] --> B[loloLanguage]
B --> C[registerLoloLanguage]
C --> D[Prism grammar]
```

The package index re-exports loloLanguage. Nothing else in the package uses this file.
