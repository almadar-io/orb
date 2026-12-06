## What this file is for
Lines: 1-38
SectionHeader renders a title with an optional subtitle, aligned left, center or right. It composes VStack and Typography from sibling files. SectionHeaderProps extends A11yProps with a required title, subtitle, align, level of 1, 2 or 3, and className.

Three lookup objects translate props into styles. levelToVariant is a Record from the numeric literal union to TypographyVariant, imported as a type. alignClasses maps an alignment to a text class, and alignToStack maps left, center and right to the stack's start, center and end values. These two are keyed by plain string, so a wrong key would give undefined rather than a compile error.

```mermaid
flowchart LR
A[level] --> B[levelToVariant]
C[align] --> D[alignToStack]
B --> E[Typography]
D --> F[VStack]
```

## The component
Lines: 40-65
SectionHeader is a React.FC with defaults center and level 2. It looks up the variant and returns a VStack with a small gap, the stack alignment, and the text class merged with the caller class through cn. A bold Typography shows the title in the chosen heading variant. The subtitle renders as muted body text only when it is truthy, using a ternary that returns null otherwise. Page and card molecules elsewhere use this atom.
