## What this file is for
Lines: 1-54
This module draws the Al-Jazari state machine diagram as a string of SVG markup on the server side, with no React. It uses the shared layout engine and path helpers imported from the shell-web lib: computeJazariLayout, the gear, lock, brain, pipe, star and arrowhead path functions, and the JAZARI_COLORS palette. It also imports layout types, the FieldValue type from the core package, and getSchemaValue from the Arabic keys module in this folder.

SchemaObj is an alias for a Record of string to unknown, since the input is arbitrary JSON. The helper esc escapes the four HTML special characters so text can sit safely in markup. gStr, gArr and gObj read a value by Arabic or English key and coerce it to a string, an array of objects or an object or null. Their casts are deliberate narrowing of unknown data after a runtime check.

## Extracting a state machine
Lines: 55-117
ExtractedSM is the shape the renderer needs: trait name, states with initial and terminal flags, transitions with a guard and effects, entity field names and an Arabic flag. extractFirstStateMachine returns that or null. It reads the orbitals array, decides the language by the presence of two Arabic keys, and loops over orbitals. For each it collects entity field names, then loops over traits and takes the first trait that has a state machine with at least one state. Mapping the raw arrays builds the states and transitions, and a guard is read from either a guard or a guards key. Returning from inside nested loops stops at the first match.

```mermaid
flowchart LR
A[schemaText] --> B[extractFirstStateMachine]
B --> C[computeJazariLayout]
C --> D[SVG string]
```

## SVG pieces
Lines: 119-234
renderGearSvg draws a state as a gear: a toothed path, an inner circle and a label. The initial state is gold with a glow filter, other states are brass, and a terminal state gets a dashed stroke. Long names are cut to nine characters with an ellipsis and a smaller font.

renderArmSvg draws one transition. It builds a tooltip from the states, the event, whether the guard is AI or deterministic, and the effect names. It outputs the curve with an arrowhead, a wider transparent path for hovering, a label box and the event text. A guard shows a brain icon if AI and a lock icon otherwise. An effect shows a pipe icon, with a count badge when more than one.

renderBorderSvg makes a pattern of eight-pointed stars as a tile fill, with a mask that cuts out the inside. renderAxisSvg draws a gold axis line with end dots and spreads the entity field names evenly along it. All these functions return string arrays joined by newlines, a simple way to build markup without a template library.

## The public function
Lines: 235-301
renderJazariDiagram takes the schema text and returns an SVG string, or an empty string if the JSON does not parse or no state machine is found. The try and catch without a binding handles invalid JSON. It picks right-to-left or left-to-right from the Arabic flag, computes the layout, and assembles a div with an svg that has a glow filter, an arrow marker, the background, border and axis, then all arms, then all gears, then the trait name. Gears come last so they sit on top of the arms.

The preview server and the orb renderer in this folder, defined elsewhere, call this function to add a diagram to the rendered page.
