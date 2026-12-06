## What this file is for
Lines: 1-33

This file holds three small layout components for forms in the web renderer of the TypeScript shell: FormSection, FormLayout and FormActions. A section groups fields under a title, a layout stacks several sections, and an actions bar holds the submit and cancel buttons.

The imports include the layout atoms, a chevron icon from the lucide-react library, the event bus and translation hooks, and DisplayStateProps from the organisms types file. FormSectionProps extends the intersection of two types. Omit of DisplayStateProps by keyof A11yProps removes the keys that A11yProps already declares, and A11yProps is added back. This avoids a clash between two declarations of the same prop. The section props are a title, a description, children, a collapsible flag, a default collapsed flag, a card flag and a column count of one, two or three.

## FormSection
Lines: 34-115

FormSection destructures its props with defaults and keeps a collapsed state in useState, starting from defaultCollapsed. The grid class comes from an object literal indexed by the column count, with responsive Tailwind classes for two and three columns.

handleToggleCollapse is wrapped in useCallback. If the section is collapsible, it flips the state and emits UI:TOGGLE_COLLAPSE with the new collapsed value on the event bus. The header, when a title or description exists, shows the title as an h3 and, if collapsible, a ghost button with a chevron that rotates when collapsed. The title row and the button both set an action prop of TOGGLE_COLLAPSE, which the atoms turn into the same UI event.

The content is built once as a fragment named content and then placed either in a Card or in a plain Box depending on the card flag. The fields grid is rendered unless the section is collapsible and collapsed.

```mermaid
stateDiagram-v2
Expanded --> Collapsed : toggle
Collapsed --> Expanded : toggle
```

## FormLayout and FormActions
Lines: 116-192

FormLayout is a VStack that places dividers between its direct children. The dividers come from an arbitrary Tailwind variant, a selector for each element that follows another, which adds top padding and a top border. This avoids having the caller insert divider elements.

FormActions is an HStack that holds buttons. Its align prop is a union of four names, and an object literal maps each to a justify class, the same lookup pattern as in FormSection. When the sticky flag is set it sticks to the bottom with a background, negative margins and a shadow written as an arbitrary value.

Each component sets displayName. Forms and wizards in the renderer compose these three to lay out their fields. The atoms they use are defined in the renderer core.

```mermaid
flowchart LR
A[FormLayout] --> B[FormSection]
A --> C[FormSection two]
A --> D[FormActions]
```
