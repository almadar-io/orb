## What this file is for
Lines: 1-17

This ESLint rule suggests that props interfaces in template files extend TemplateProps of an entity type, so all data flows through the entity prop. It belongs to the Almadar Templates category and imports isTemplateFile from the helpers module, defined elsewhere. The meta declares a suggestion with one message, mustExtend, that names the interface.

## Scoping
Lines: 19-22

create reads the filename and returns an empty visitor if the file is not a template file.

```mermaid
flowchart LR
A[isTemplateFile] --> B[TSInterfaceDeclaration]
```

## Checking the extends list
Lines: 23-55

The TSInterfaceDeclaration visitor returns unless the interface name ends with Props. It then computes extendsTemplateProps: if the interface has an extends list, it uses some to test each heritage clause. An Identifier expression matches when its name is TemplateProps. A member expression, written as Module.TemplateProps, matches when its property name is TemplateProps. Everything else returns false.

Note that the check ignores the generic argument, so any TemplateProps matches regardless of the entity type. If the interface does not extend it, the rule reports on the interface name with that name as data. The module exports the rule, and the plugin index, defined elsewhere, registers it.

```mermaid
flowchart LR
A[Props interface] --> B[Identifier extends]
A --> C[Member extends]
B --> D[TemplateProps found]
C --> D
D -->|no| E[mustExtend]
```
