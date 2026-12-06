## What this file is for
Lines: 1-24
Spacer is a layout atom: an empty element that either grows to fill free space in a flex container or takes a fixed size. It pushes siblings apart. The doc tag layoutOnly marks it as having no content of its own.

SpacerSize is a union of six named sizes plus auto. SpacerProps extends A11yProps with size, axis and className.

## Size tables
Lines: 26-42
horizontalSizes and verticalSizes are Records keyed by Exclude of SpacerSize and auto. Exclude removes a member from a union, so these tables cover only the fixed sizes and the compiler knows auto is never a key. One table gives width classes and the other gives height classes.

```mermaid
flowchart LR
A[size auto] --> B[flex-1 div]
C[fixed size] --> D[horizontalSizes]
C --> E[verticalSizes]
```

## The component
Lines: 44-75
Spacer is a React.FC with defaults of auto and horizontal. When size is auto it returns a div with the flex-1 class. After that early return, TypeScript has narrowed size to the fixed members, so indexing the tables type checks. Otherwise it picks a class from the width or height table by axis and returns a div that does not shrink. Both divs are aria-hidden and spread the filtered rest props. The file also has a default export. Layout code elsewhere in the crate places Spacer between stack children.
