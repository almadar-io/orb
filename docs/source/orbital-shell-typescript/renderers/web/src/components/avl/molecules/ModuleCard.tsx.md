## What this file is for
Lines: 1-41

This file defines ModuleCard, a structured card for the module zoom band, from 0.4 times to 1.0 times zoom. The header says it holds an entity section with a glyph, persistence and a grid of field types, a section per trait with a MiniStateMachine and emit and listen markers, and a pages section. It sits in the avl molecules folder of the web renderer.

The imports are React, domPassthrough, Handle, Position, useNodeId and ReactFlowProvider from the xyflow package, three atoms, the MiniStateMachine and AvlExplain siblings, Box, theme colors, and the types FieldType, EntityPersistence, A11yProps and AvlNodeData. ModuleCardProps extends Omit of AriaAttributes without the A11yProps keys, and A11yProps. It has a doc comment with a capabilities tag. The field data is an AvlNodeData with a long JSON example, and annotations are a Record from trait name to AvlAnnotations.

## Helpers and style tables
Lines: 43-63

toFieldKind lowercases a type name and returns it as a FieldType when it is in a list of seven known names, using includes and a type assertion, otherwise it returns string. PERSISTENCE_BORDER is a Record from persistence kind to Tailwind classes giving a left border that is solid, dashed, double or dotted. PERSISTENCE_ICON maps each kind to a unicode escape for a small symbol, with comments naming the shapes.

## The inner card
Lines: 65-173

ModuleCardInner destructures the data fields. The column count of the field grid is the field count divided by three, rounded up, clamped between two and three with Math.min and Math.max.

The card is a div with theme variable classes and the DOM safe rest props. Two xyflow Handles sit at the left, as a target, and at the right, as a source, so event wires can connect. The header shows the orbital name. The entity section uses a border class looked up from PERSISTENCE_BORDER with a fallback of an empty string, shows an AvlEntity in a small svg, the entity name and the persistence icon. The field grid maps each field to an AvlFieldType glyph inside an AvlExplain popover with the name and type, and then the field name.

Trait sections map each trait: they look up details by name, filter the external links into outgoing emits and incoming listens by direction and trait name, and render a MiniStateMachine when detail exists. When links exist, small colored labels show the listened events with a left arrow and the emitted events with a right arrow. A pages section shows an AvlPage glyph and route for each page.

```mermaid
flowchart LR
A[AvlNodeData] --> B[Entity section]
A --> C[Trait sections]
A --> D[Pages section]
C --> E[MiniStateMachine]
```

## The self contained wrapper
Lines: 175-196

ModuleCardInner has its displayName set. The exported ModuleCard is a wrapper. The comment explains the reason: Handle needs the React Flow store, so alone it would throw a missing provider error. useNodeId returns null when the component is not a flow node. In that case the wrapper adds its own ReactFlowProvider. Inside the FlowCanvas, where it is a real node, it renders raw so that providers are not nested. So the provider is an implementation detail, not a requirement for using the component.

## How the crate uses it
Lines: 195-195

The file exports the props type and ModuleCard, and the molecules index re-exports both. Where the zoom band chooses it is defined elsewhere.
