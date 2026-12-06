## What this file is for
Lines: 1-20

This ESLint rule suggests that organism props interfaces carry the closed circuit base props. It imports isOrganism from the helpers module, defined elsewhere. Two arrays name the expectations: REQUIRED_PROPS holds className, and RECOMMENDED_PROPS holds isLoading, error, entity, sortBy, sortDirection, page, pageSize, totalCount and searchValue.

The meta declares a suggestion, not a hard problem, with one message, missingProp, that takes the interface and prop names. The schema is empty.

## Scoping
Lines: 22-27

create reads the filename and returns an empty visitor unless the file is an organism and has a ts, tsx or jsx extension. Note that unlike its sibling rules it does not skip story files here.

```mermaid
flowchart LR
A[REQUIRED_PROPS] --> C[allExpected]
B[RECOMMENDED_PROPS] --> C
C --> D[report missing]
```

## Collecting declared props
Lines: 28-52

The TSInterfaceDeclaration visitor skips anything not named with the Props suffix. It builds a Set called declaredProps by looping over the body members and adding the name of each property signature that has an Identifier key.

If the interface has an extends list it returns without reporting. The comment explains why: the rule cannot resolve what a parent interface provides, so it only checks interfaces that extend nothing. That is a deliberate limit, since the lint rule works on one file's syntax tree and has no type information.

## Reporting missing props
Lines: 54-70

The code spreads the two arrays into allExpected with the spread operator and checks each against the set. Each missing prop produces one report anchored on the interface name, with the interface name and prop name as data. The module exports the rule, and the plugin index, defined elsewhere, registers it.

```mermaid
flowchart LR
A[Props interface] --> B[declaredProps set]
B --> C[has extends]
C -->|no| D[missingProp per name]
```
