## What this file is for
Lines: 1-31

This ESLint rule suggests that organism and molecule components import useTranslate so user-facing text can be translated. It imports isStoryFile, isTemplateFile and isOrganism from the helpers module, defined elsewhere.

Two local helpers classify paths by regular expression. isMolecule checks for a molecules directory in the path. isAtom checks for an atoms directory and not isMolecule. The meta declares a suggestion rule with one message, missingUseTranslate, which shows the line to add.

```mermaid
flowchart LR
A[isMolecule] --> B[isAtom]
B --> C[create scoping]
```

## Scoping
Lines: 33-46

create reads the filename and returns an empty visitor unless the file is tsx and lies under design-system or renderers/web/src/components. It also skips stories, atoms and templates, and finally skips anything that is neither an organism nor a molecule. Each early return is a separate gate, ordered from cheap to specific.

## State and the import visitor
Lines: 48-69

Two variables live in the create closure: a boolean hasUseTranslateImport and an array exportedComponents. The ImportDeclaration visitor reads the source string and proceeds if it is the shell-web core entry, matches a core barrel path by regular expression, or contains useTranslate. It then loops over specifiers and sets the flag when an ImportSpecifier imports the name useTranslate.

## Exports and exit report
Lines: 71-107

The ExportNamedDeclaration visitor collects capitalised exported variables and functions, in the same way as the displayName rule. The "Program:exit" visitor runs after the whole file has been visited. If the import was seen it returns, and if no components were exported it also returns. Otherwise it reports once, on the first exported component. The module exports the rule, and the plugin index, defined elsewhere, registers it.

```mermaid
stateDiagram-v2
[*] --> NoImport
NoImport --> HasImport : useTranslate imported
NoImport --> Report : exit with exports
HasImport --> [*] : exit
```
