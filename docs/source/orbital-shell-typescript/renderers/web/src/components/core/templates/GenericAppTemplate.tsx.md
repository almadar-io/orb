## What this file is for
Lines: 1-35

GenericAppTemplate is a simple template that fits any application: a header with a title and actions, a main content area, and an optional footer. The header says it is composed from the Box, Typography and Button atoms, in the spirit of atomic design.

The imports are the A11yProps type, cn, domPassthrough and the atoms, and TemplateProps from the sibling types file. A comment explains the entity type: the compiler binds the generic row array, and this template does not read entity fields, so it uses the default TemplateProps type parameter instead of a narrow local shape.

GenericAppTemplateProps extends TemplateProps with its default type argument and the aria attributes. It requires a title and children, and takes an optional subtitle, header actions, a footer and a class name.

## The component
Lines: 37-89

GenericAppTemplate destructures its props. It takes entity out of the props even though it never uses it, which keeps that field from ending up in the rest object that is passed to domPassthrough, and so keeps it off the DOM element.

The root is a full-height flex column. The header Box has a heavy bottom border and holds the title in a heading and the optional subtitle, with the actions in an HStack on the other side. The main area is a scrolling Box that grows to fill the space and wraps the children in a padded Box. The footer appears only when given and is drawn in a muted background with a top border. Each optional part uses the and operator to render only when present. displayName is set at the end.

```mermaid
flowchart LR
A[GenericAppTemplate] --> B[Header]
A --> C[Main content]
A --> D[Footer]
```

How the crate uses it: the templates index re-exports it with its props type, and the component registry maps its name to it.
