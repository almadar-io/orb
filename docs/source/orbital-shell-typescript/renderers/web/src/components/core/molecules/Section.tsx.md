## What this file is for
Lines: 1-47

This file defines Section, a semantic wrapper that groups related content under an optional title, description and action, with consistent spacing. It sits in the web renderer's molecules folder and uses the Typography and Box atoms, the SurfaceBoundary helper and the cn class joiner from the shared core.

Two union types, SectionPadding and SectionVariant, list the allowed strings. SectionProps extends A11yProps. It has the title, description, an action node, padding, variant, divider, className, required children, extra class names for the header and the content, and isLoading and error fields. The as prop has the type React.ElementType, which means any tag name or component, so the caller chooses the HTML element that is rendered. A union of string literals like SectionVariant lets the compiler reject a misspelled variant.

```mermaid
classDiagram
SectionProps <|-- A11yProps
SectionProps --> SectionPadding : padding
SectionProps --> SectionVariant : variant
```

## Style tables
Lines: 48-67

paddingStyles is a Record keyed by the padding union, so each size must have a class. variantStyles is a Record keyed by the variant union. The default has no classes, the card variant uses a surface-content class that the comment says always paints and keeps nested blocks flat, bordered uses an array of classes joined with a space, and filled uses a muted background. Joining an array of strings is a tidy way to split long class lists across lines.

## The component
Lines: 68-144

Section is a React.FC. The as prop is renamed to Component during destructuring and defaults to the string section. Renaming with a colon in a destructuring pattern gives the local variable a new name, which JSX needs because a component must start with a capital letter.

hasHeader is true when any of title, description or action is present. wrap is a small helper that puts content inside SurfaceBoundary only for the card variant, so other variants render the node unchanged.

The result is built with React.createElement, not JSX. The comment explains why: a prop typed as ElementType makes TypeScript infer the children prop as never, so the call form avoids the error. createElement takes the type, a props object and the children. The props object spreads domPassthrough of rest, then sets className from the padding, variant and caller classes.

The children are a fragment. If there is a header, it renders a Box with a column layout that becomes a row on wider screens, with a bottom border and extra spacing when divider is set. Inside it, the title is an h4 Typography, the description is muted body text, and the action sits in a separate Box that does not shrink. The content Box holds the children and takes contentClassName.

The file has a named export and a default export of the same component. Which pages use Section is defined elsewhere.

```mermaid
flowchart LR
A[SectionProps] --> B[paddingStyles]
A --> C[variantStyles]
A --> D[Section]
D --> E[SurfaceBoundary]
```
