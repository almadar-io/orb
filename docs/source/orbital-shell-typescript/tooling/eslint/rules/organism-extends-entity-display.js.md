## What this file is for
Lines: 1-22

This ESLint rule requires that a props interface in an organism component, if it has an entity or data prop, extends EntityDisplayProps, so that organisms share a base contract. It imports isOrganism and isStoryFile from the helpers module, defined elsewhere.

The meta object declares a problem rule with one message, mustExtend, that takes interfaceName and propName placeholders. The create function reads the filename, falling back to the older getFilename call. If the file is not an organism or is a story file it returns an empty visitor, so the rule does nothing there.

## The Form exception
Lines: 20-23

A regular expression test on the filename whitelists Form.tsx, which is documented as an exception. Returning an empty object from create is the idiom to switch a rule off for a file.

```mermaid
flowchart LR
A[filename] --> B[is organism]
B --> C[not story]
C --> D[not Form.tsx]
D --> E[visitor active]
```

## Checking the interface
Lines: 24-45

The TSInterfaceDeclaration visitor uses optional chaining to read the name and returns unless it ends in Props. It uses some on the body members to see whether any property signature has an identifier key named entity or data, and returns if none.

It then checks the extends list with another some call. For each heritage clause it works out a type name: the expression is an Identifier, or a TSTypeReference, or neither, giving null. It compares with EntityDisplayProps. Optional chaining with question-dot is how the code avoids errors when a parser node lacks a field.

## Reporting
Lines: 47-63

If no extends match, the code finds the first entity or data member to anchor the report, falling back to the whole interface node. The data object carries the interface name and the prop name, or the literal entity/data when no member was found. The module then exports the rule, and the plugin index, defined elsewhere, registers it.

```mermaid
flowchart LR
A[Props interface] --> B[has entity or data]
B --> C[extends EntityDisplayProps]
C -->|no| D[mustExtend report]
```
