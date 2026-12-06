## What this file is for
Lines: 1-28

This ESLint rule keeps behavior files to atom and molecule patterns. The header comment explains it: behaviors in dot-orb files must not use organism or template patterns, except form and form-section, which are allowed by convention. It needs the JSON-with-comments parser configured for dot-orb files. A comment also shows a small script that regenerates the blocked list from the component mapping file, filtering import paths that contain organisms or templates.

The list is a Set called BLOCKED_PATTERNS. A set gives fast membership checks. It holds kebab-case pattern names, grouped by comments into non-game organisms and non-game templates, such as page-header, entity-list, wizard-container, dashboard-grid and auth-layout.

## Aliases and the rule meta
Lines: 106-128

ALIASES is an object mapping form and form-section to null, marking them as explicitly allowed. The rule checks membership with the in operator, which tests whether a key exists on an object even when its value is null.

meta sets type problem, the docs description, a message with placeholders written in double braces, which ESLint fills from the data object passed at report time, and an empty schema.

## The create function
Lines: 130-166

create reads the file name and returns an empty visitor object unless it ends with the dot-orb extension and its path contains the word behaviors. The only visitor is JSONProperty, a node type supplied by the JSON parser and not by the JavaScript parser. It looks for a property whose key is the literal type and whose value is a string literal. The value is the pattern name. If the name is an alias it returns; if the blocked set has it, context.report is called on the value node with the pattern passed as data.

```mermaid
flowchart LR
A[orb file] --> B[JSONProperty type]
B --> C[BLOCKED_PATTERNS]
C --> D[report]
```

## How the tooling uses it
Lines: 166-166

index.js registers it as behavior-no-organisms and enables it in the recommended and behaviors configs. The blocked names come from component-mapping data defined elsewhere in the monorepo; the list here is a copy that the comment tells the maintainer how to regenerate.
