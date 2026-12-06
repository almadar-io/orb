## What this file is for
Lines: 1-26

This is an ESLint rule that forbids an entity prop on atom and molecule components. The rule's own message says atoms and molecules are pure UI building blocks that take normal typed props, and only organisms and templates should be entity-aware.

It imports two predicates, isAtomOrMolecule and isStoryFile, from a helpers module of the plugin, which is defined elsewhere. A Set named EXCEPTED_FILES lists component names that legitimately need entity-like data, such as DataGrid, DataList, TableView, DocumentPanel, DocumentDetails, ButtonGroup, FilterGroup and SearchInput; each has a comment explaining why. isExcepted loops over the set and checks whether the file name ends with a slash, the name and a tsx or jsx extension, returning true on the first match.

## The rule object
Lines: 28-47

module.exports is an object with the two parts ESLint expects. meta describes the rule: its type is problem, a docs description and category, a messages table keyed by the message id noEntityProp, and an empty schema array, meaning the rule takes no options. create is a function that receives a context and returns an object of visitor functions, keyed by AST node type names.

create reads the file name from context.filename, falling back to the older getFilename method. It returns an empty object, meaning no visitors, if the file is not an atom or molecule, is a story, or is excepted. Returning no visitors turns the rule off for that file at no cost.

```mermaid
flowchart LR
A[filename] --> B[isAtomOrMolecule]
B --> C[visitors]
D[story or excepted] --> E[no visitors]
```

## The visitors
Lines: 49-84

The visitor TSPropertySignature fires for each property in an interface or type literal. It checks that the key is an identifier named entity, then walks two parents up, since the property's parent is the body of the interface, to check for a TSInterfaceDeclaration whose name ends with Props. Optional chaining guards every step. If it matches, context.report records the problem on the node with the message id.

The visitor TSTypeAliasDeclaration handles type aliases: it returns unless the alias name ends with Props and its type is an object type literal, then loops over the members and reports any property signature keyed entity. The two visitors together cover both interface and type alias spellings of a props type.

## How the tooling uses it
Lines: 84-85

index.js requires this module and registers it as atom-molecule-no-entity-prop, set to error in the recommended config.
