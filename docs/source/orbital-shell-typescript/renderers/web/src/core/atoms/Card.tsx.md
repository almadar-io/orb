## What this file is for
Lines: 1-43
This file defines Card, the core container atom for a surface with an optional title and subtitle, plus small subcomponents for header, title, content and footer. It imports cn, SurfaceBoundary from the surface context provider, useEventBus, the Spinner atom and pressableProps.

CardShadow is a union of four sizes. CardLook is a union of seven names and the comment calls it a layer two visual treatment, orthogonal to the semantic variant, which conveys role or state. CardProps extends the div attributes without the A11yProps keys, plus A11yProps. Its fields are className, variant of four names, padding, title, subtitle, shadow, look, children, action (an EventKey emitted on click for trait dispatch) and loading.

```mermaid
flowchart LR
A[CardProps] --> B[Card]
C[variantStyles] --> B
D[lookStyles] --> B
B --> E[CardHeader and 4 more]
```

## Style tables
Lines: 45-105
variantStyles holds class strings for default, bordered, elevated and interactive. Default and bordered share the same content surface. A comment explains hoverLift, a separate class string: only a card that does something on click lifts on hover, and a static card does not pretend to be clickable.

paddingStyles and shadowStyles map prop values to classes, the second as a Record over CardShadow. lookStyles is a Record over CardLook whose entries are applied after the variant, so they override shadow, border, radius and padding. The elevated look is an empty string, since the default already looks elevated, and each other look is a delta on that baseline.

## The component
Lines: 107-171
Card is made with forwardRef. Defaults are the bordered variant, medium padding and the elevated look. It takes the event bus. handleClick is defined with a conditional expression: when an action exists, a function emits UI: and the action with an empty payload and then calls the caller's onClick; otherwise it is the caller's onClick, which may be undefined. pressableProps turns whichever handler exists into the right props for keyboard and mouse use.

The root div gets class names composed with cn: base rounding, a chrome-panel class, the variant, the hover lift only when a handler exists and the variant is not already interactive, padding, look and shadow override. When loading is true, a Spinner overlay appears. When a title or subtitle exists, a header block renders an h3 and a paragraph. Children are wrapped in SurfaceBoundary, from the surface context, which is defined elsewhere and marks a nested surface.

```mermaid
classDiagram
Card <-- CardHeader
Card <-- CardBody
Card <-- CardFooter
```

## Subcomponents
Lines: 173-223
Card gets a displayName. CardHeader, CardTitle, CardContent, CardFooter are small forwardRef components that apply fixed classes and spread the other props. CardBody is a second name for CardContent, with the comment that shared component types use it. Assigning the same object means setting displayName on CardBody also changes the displayName of CardContent, since both names point to one object.

## How the crate uses it
Lines: 222-223
Other files in this renderer compose Card, such as the learning canvases and the game HUD and menu. Those are defined elsewhere.
