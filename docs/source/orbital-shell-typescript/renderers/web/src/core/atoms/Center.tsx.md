## What this file is for
Lines: 1-35
This file defines Center, a small layout atom that centres its children horizontally, vertically or both. It uses domPassthrough to filter extra props for the DOM, A11yProps from core and the cn class helper.

CenterProps extends A11yProps. A doc tag layoutOnly tells the pattern tools that this component only lays out. The fields are inline (inline-flex or flex), horizontal, vertical, minHeight (a string or number), fullHeight, fullWidth, className, style, children (required) and as, a React.ElementType that lets the caller choose the tag.

```mermaid
flowchart LR
A[CenterProps] --> B[Center]
C[cn] --> B
B --> D[createElement]
```

## The component
Lines: 37-67
Center is a React.FC with defaults: not inline, both axes centred, no full size. It destructures the as prop and renames it to Component with a default of div. The merged style adds minHeight in front of the caller's style when minHeight is set, so the caller's style can override it.

Rather than JSX it calls React.createElement with the chosen component and one props object. That avoids the typing problem of a polymorphic tag in JSX. The props object spreads domPassthrough of the rest, which keeps only attributes valid for the DOM, builds the class list with cn from flex or inline-flex, justify-center, items-center and the size flags, and passes the style and children.

```mermaid
sequenceDiagram
Caller->>Center: props and children
Center->>domPassthrough: rest props
Center->>createElement: tag, classes and style
```

## How the crate uses it
Lines: 69-70
The file has a default export in addition to the named one. Its users are not shown here and are defined elsewhere.
