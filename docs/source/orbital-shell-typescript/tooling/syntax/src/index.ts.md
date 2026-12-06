## What this file is for
Lines: 1-59
This is the public entry point of the @almadar/syntax package, which does registry-driven syntax highlighting for .orb and .lolo programs with colors aligned to the Almadar Visual Language. The file has no logic: it re-exports names from other modules, grouped under comment banners.

The .orb group exports registerOrbLanguage, classifyOrbToken, isRegisteredOperator and isRegisteredPattern from the prism-orb module, and orbLanguage from the refractor-orb module. A doc comment shows how to register orbLanguage with react-syntax-highlighter. The .lolo group exports registerLoloLanguage and classifyLoloToken from the lolo Prism module and loloLanguage from its refractor wrapper, with the matching usage note.

The i18n group exports translateLolo and translateOrb, which render an English program in Arabic or Slovenian, along with stdOperatorTables, installNativeLanguages and the error class. The doc comment explains that core cannot import std and std does not publish its tables, so this package owns the binding. A second block exports the multilingual word list helpers, and a line with export type re-exports LanguageCode, OperatorTables and JsonValue as types only. The last group exports the color constants CODE_SURFACES and ORB_COLORS.

A barrel file like this fixes the public surface in one place. Anything not named here is private to the package, which is how modules and visibility work in TypeScript packages with an exports map.

```mermaid
flowchart LR
A[index] --> B[prism-orb]
A --> C[prism-lolo]
A --> D[i18n]
A --> E[colors]
```

Consumers import the highlighter registrars and the language definitions from the package root. The shared module, defined elsewhere, is used by the Prism modules and is not exported here.
