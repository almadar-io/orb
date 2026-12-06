## What this file is for
Lines: 1-3

This ESLint rule bans raw HTML elements in JSX so that code uses the shell-web component library instead. It lives in the rules folder of the eslint tooling package. It imports four names from the shared helpers module: the sets BLOCKED_HTML_ELEMENTS and ALLOWED_HTML_ELEMENTS and the predicates isAtomOrMolecule and isStoryFile. Their definitions are in the helpers file, not here.

## The replacement table
Lines: 5-37

ELEMENT_REPLACEMENTS is an object literal from element names to a human readable suggestion string. A div maps to Box, VStack or HStack, headings map to Typography with a variant, button maps to Button, table parts map to DataTable, and so on. It is data only and is used to make the error message helpful.

## Rule metadata
Lines: 39-51

The exported rule has meta with type problem, a description, one message named noRawElement with element and replacement placeholders, and an empty schema.

```mermaid
flowchart LR
A[BLOCKED set] --> D[JSXOpeningElement]
B[ALLOWED set] --> D
C[ELEMENT_REPLACEMENTS] --> D
```

## The create function and its exemptions
Lines: 53-88

create reads the filename from the context. Two early exits return an empty visitor object, which makes the rule do nothing for that file: atoms and molecules, which implement the primitives and so need raw elements, and story files, which use raw wrappers for demos. Deciding at create time rather than per node is cheaper.

Otherwise the JSXOpeningElement visitor takes the name node. It ignores anything that is not a simple JSXIdentifier, so member forms like Foo.Bar are skipped. It skips names in the allowed set, which covers SVG, canvas and media. If the name is in the blocked set, it reports with the element name and the replacement from the table, falling back to a generic phrase.

```mermaid
flowchart LR
A[filename] --> B[atom or story]
B -->|yes| C[empty visitor]
B -->|no| D[check element name]
D --> E[report]
```

## How the crate uses it
Lines: 88-88

The module exports the rule object, and the plugin entry of the tooling package, defined elsewhere, registers it for linting the shell-web code.
