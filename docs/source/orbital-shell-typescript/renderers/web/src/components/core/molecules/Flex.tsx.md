## What this file is for
Lines: 1-44

Flex is a layout primitive in the web renderer of the TypeScript shell. The header says it is a full flexbox container, distinct from the stack components. Stack covers the common case with gap, align and justify. Flex exposes direction, wrap, grow, shrink and basis one by one, and can be inline.

The file defines five string literal union types, FlexDirection, FlexWrap, FlexAlign, FlexJustify and FlexGap, and a FlexProps interface that extends A11yProps. Each prop has a union, so a typo such as a wrong gap name is a compile error. grow and shrink accept a boolean or a number, basis accepts a string or a number, and the as prop is typed React.ElementType, which lets a caller pick the HTML tag or another component.

```mermaid
classDiagram
FlexProps --> FlexDirection : direction
FlexProps --> FlexWrap : wrap
FlexProps --> FlexAlign : align
FlexProps --> FlexJustify : justify
FlexProps --> FlexGap : gap
```

## Style tables
Lines: 45-84

Five constants map each union to Tailwind class names. Each is typed as Record of the union to string, so the compiler checks that every member of the union has an entry. For example md gap maps to gap-4 and the 2xl gap maps to gap-12. Writing class names in full strings, instead of building them by joining pieces, lets Tailwind find them when it scans source files.

## The component
Lines: 85-135

Flex is typed React.FC of FlexProps and destructures its props with defaults: row, nowrap, stretch, start, no gap, not inline. The as prop is renamed to Component with a default of div, which is required because a JSX element name must start with a capital letter.

The grow, shrink and basis values go into an inline style object rather than classes, since they may be arbitrary numbers. A true grow becomes 1, false becomes 0, and a number is kept. A numeric basis is turned into a pixel string. The style is only attached when at least one key was set, checked with Object.keys, and otherwise it is undefined.

The element is made with React.createElement instead of JSX, because the tag is a variable. The class name is built by cn from the inline-flex or flex choice and each lookup table. The leftover props go through domPassthrough, which filters them to safe DOM attributes.

The file sets displayName and has both a named and a default export. Other layout code in the renderer uses Flex when the stack components cannot express the needed axes. Stack and the cn helper are defined elsewhere in the renderer core.
