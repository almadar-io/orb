## What this file is for
Lines: 1-5
This file holds the shared types for the Al-Jazari state machine drawing in the web renderer. Its header says it is pure TypeScript with no React or DOM dependency, so a layout can be computed anywhere and then drawn by a component. It sits in the jazari folder of the renderer's lib directory and holds only data shapes plus one constant table.

## Gear, guard and effect layouts
Lines: 6-42
JazariGearLayout describes one state node as a gear: its name, center coordinates cx and cy, a radius, and two booleans for initial and terminal states. Each is an interface, which is a structural type: any object with these fields fits, and nothing exists at runtime.

JazariGuardInfo and JazariEffectInfo are small markers placed along a transition arm. The guard sits at the thirty percent point and carries an isAI flag that tells a call-service guard from a deterministic one. The effect sits at the seventy percent point and carries a count and the list of names used for a tooltip.

```mermaid
flowchart LR
A[JazariGearLayout] --> B[JazariLayout]
C[JazariGuardInfo] --> D[JazariArmLayout]
E[JazariEffectInfo] --> D
D --> B
```

## Arm layout
Lines: 44-64
JazariArmLayout is one transition: the from and to state names, the event label, an SVG path string for the curve, and the label position at the arm's midpoint. The guard and effect fields have the type JazariGuardInfo or null and JazariEffectInfo or null. A union with null is how TypeScript says a value may be absent while the key is still always present. A boolean isSelfLoop marks an arm that returns to its own state.

## The whole diagram layout
Lines: 66-86
JazariLayout gathers everything a renderer needs: the total width and height, arrays of gears and arms, and the golden axis, given as a Y position with start and end X values. It also lists entity field labels to show on the axis. The direction field has the type 'ltr' | 'rtl', a union of string literals that limits the value to two exact strings and supports right-to-left scripts.

```mermaid
classDiagram
JazariLayout --> JazariGearLayout : gears
JazariLayout --> JazariArmLayout : arms
JazariArmLayout --> JazariGuardInfo : guard
JazariArmLayout --> JazariEffectInfo : effect
```

## Colors and how the crate uses them
Lines: 88-97
JAZARI_COLORS is a constant object with brass, gold, sky, crimson, lapis, ivory and darkBg hex colors. The as const suffix freezes it to the literal types, so each value is typed as its exact string and every property is read-only.

The code that computes layouts and the components that draw them are defined elsewhere in the jazari folder and are not shown in this file. They import these types so the geometry and the palette stay in one place.
