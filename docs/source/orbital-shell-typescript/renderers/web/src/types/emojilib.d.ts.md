## What this file is for
Lines: 1-1

This ambient declaration file supplies types for the emojilib package, which ships without any. It contains a single declare module block and no run-time code.

## The module declaration
Lines: 1-7

Inside declare module emojilib, an interface EmojilibEntry describes one emoji record: a list of keywords, the character itself, a flag for the fitzpatrick skin tone scale, and a category string. An interface inside a module declaration is local to that module's types.

## The export form
Lines: 8-16

A comment explains that the package is CommonJS, written as module.exports equals an object, and that Node's ES module loader cannot resolve named imports from it. So the file declares a constant emojilib typed as an object with a lib record from string to EmojilibEntry, an ordered array of strings and an array of skin tone modifier strings. It then uses the export equals form, the TypeScript syntax that models a CommonJS module whose whole export is one value, and code consumes it through the default import.

```mermaid
flowchart LR
A[emojilib] --> B[lib record]
A --> C[ordered list]
A --> D[modifiers]
B --> E[EmojilibEntry]
```

Components that offer an emoji picker import emojilib by its default and get these types. The package itself is installed separately.
