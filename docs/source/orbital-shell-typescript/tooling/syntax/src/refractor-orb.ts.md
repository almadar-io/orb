## What this file is for
Lines: 1-26
This small module adapts the .orb Prism language to the form refractor expects. Refractor, used by react-syntax-highlighter, wants a function that takes a Prism instance and registers a language. The header shows the usage with registerLanguage.

It imports registerOrbLanguage from the prism-orb module. The exported function orbLanguage takes a parameter of type unknown and casts it to a Record of string to unknown, then calls the register function. The parameter type unknown is the safe top type, and the cast states the one assumption made about the host library.

Two properties are then assigned on the function, displayName with the value orb and aliases as an empty array cast to string[]. The comment says refractor expects both. A function is an object in JavaScript, so it may carry properties, and TypeScript accepts such assignments after a function declaration in the same file as a declared expando.

```mermaid
flowchart LR
A[refractor] --> B[orbLanguage]
B --> C[registerOrbLanguage]
C --> D[Prism orb]
```

The package index re-exports orbLanguage, and consumers register it with their highlighter. Nothing else in the package imports this file.
