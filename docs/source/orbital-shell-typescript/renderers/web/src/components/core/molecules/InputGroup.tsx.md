## What this file is for
Lines: 1-35

InputGroup is a React molecule in the web renderer of the TypeScript shell. It places an Input between optional left and right addons, such as an icon or a piece of text, so they look like one field. The header says it uses the Input, Button, Icon and Typography atoms.

The imports include InputProps from the renderer core and the LucideIcon type from the lucide-react library. InputGroupProps extends the intersection of two things. The first is Omit of InputProps, with the icon and iconRight keys and every key of A11yProps removed. The second is A11yProps itself. Removing the keys avoids a conflict between the input's own icon props and the group's addons, and between the two declarations of accessibility props. The addons are typed as a union of React.ReactNode and LucideIcon, so a caller may pass text, an element or an icon component.

```mermaid
classDiagram
InputProps <|-- InputGroupProps
A11yProps <|-- InputGroupProps
InputGroupProps --> LucideIcon : addon
```

## Splitting props and drawing addons
Lines: 36-88

The component takes the left addon, the right addon and a className, and collects the rest into inputProps. The input's own className is then separated with a second destructuring step. That step casts inputProps to an intersection with an optional className, because the type of the rest object does not expose it.

renderAddon is a local function that takes an addon and a position. A falsy addon returns null. Then it decides whether the addon is an icon component. A LucideIcon is a function or an object with a render key, as forwardRef components are, and the check uses typeof and the in operator. The cast of the object to object in that check is needed to use in on a value of a wide type. An icon addon is drawn inside a box with muted background and a border on three sides, rounded on the outer corner, with the border on the inner side removed.

Anything else is treated as content. A plain string goes through Typography, and any other node is shown as it is. The box styling is the same, and the position decides which corners are rounded.

## The layout
Lines: 89-111

The root is a flex container with stretch alignment. The left addon is drawn first if present, then a flex one wrapper holds the Input, then the right addon. The Input gets class names that remove the rounding on the sides that touch an addon, followed by the caller's own class name, using cn.

The file sets displayName. It does not use domPassthrough and does not start with a use client directive. Forms in the renderer use this component for fields such as a price with a currency sign or a search with an icon. The Input atom is defined in the renderer core.

```mermaid
flowchart LR
A[Left addon] --> B[Input]
B --> C[Right addon]
```
