## What this file is for
Lines: 1-8

This ESLint rule requires a data-entity-row attribute on the outermost element rendered for each entity inside a map call in organism components, so the verification system can find entity rows in the page. It imports isOrganism, isStoryFile and isGameOrganism from the helpers module, defined elsewhere. Unlike the other rules it carries real helper functions, because it must reason about the shape of a callback.

## Finding the returned JSX
Lines: 9-34

getReturnedJSX takes the body of a map callback and finds the outermost JSX it returns. It is a recursive function with three cases. A JSXElement or JSXFragment is returned as is. A ConditionalExpression recurses into the consequent and falls back to the alternate through the or operator. A BlockStatement loops over its statements and recurses on the argument of any return. It returns null when nothing matches. Recursion over a tree of node types is the standard way to handle the many shapes an arrow function body can take.

```mermaid
flowchart LR
A[callback body] --> B[JSX element]
A --> C[conditional]
A --> D[block with return]
C --> B
D --> B
```

## Attribute and key checks
Lines: 36-118

hasJSXAttribute returns false unless the node is a JSXElement, then uses some over the opening element's attributes to look for a JSXAttribute with a given name.

hasEntityKeyPattern decides whether a map is iterating entities, as opposed to fields or indices. It reads the callback's first parameter and computes its name if it is a plain Identifier. It then scans the attributes for a key attribute whose value is an expression container. Three shapes count as an entity key: member access param.id, the optional chaining form param?.id which appears as a ChainExpression, and a bare id when the parameter is an ObjectPattern that destructures id. For the destructured case it verifies that the pattern really has an id property. Anything else, such as key by field or index, returns false.

## Metadata and the visitor
Lines: 120-179

The meta declares a problem rule with one message, missingEntityRow, explaining where to add the attribute. In create, non-organism files, stories and game organisms are skipped by returning an empty visitor.

The CallExpression visitor continues only for calls of a member named map. It requires the first argument to be an arrow or function expression, takes its body, and finds the returned element, which must be a JSXElement. It then applies the entity key test with the first parameter, and reports on the opening element if the attribute data-entity-row is absent. The module exports the rule, and the plugin index, defined elsewhere, registers it.

```mermaid
flowchart LR
A[map call] --> B[getReturnedJSX]
B --> C[hasEntityKeyPattern]
C --> D[hasJSXAttribute]
D -->|missing| E[missingEntityRow]
```
