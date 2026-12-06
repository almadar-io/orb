## What this file is for
Lines: 1-44

This file defines AvlOrbitalMachine, which draws a whole mounted orbital on one canvas. The header explains the design: each rendering trait is a box nested inside its parent, boxes within an expand depth draw their own state machine, the rest are compact boxes that open in place, traits that never paint sit in a background lane, and listens between traits are dashed wires drawn only for the chosen trait and for the route of the last dispatch. Choosing a box emits an event, and an inspect toggle can pick a trait from the live page.

It sits in the avl molecules folder of the web renderer. The imports bring in React hooks, the types MountedOrbital, MountedTrait, EventEmit and A11yProps from the core package, createLogger from the logger package, UI primitives from the renderer core, two hooks, a themed portal, the layout engine from lib/avl-elk-layout and theme values from lib/avl-theme. It also reuses constants and metricsFor from the AvlStateMachine file. A logger is created with the name almadar:ui:avl:orbital-machine.

## Props and constants
Lines: 45-112

OrbitalFocusTarget names a transition to scroll to, with trait, event, from, to and a nonce that changes on each request so asking twice scrolls twice. AvlOrbitalMachineProps extends A11yProps and documents every field with defaults and JSON examples: the mounted orbital, the active states, the last fired transition, the route of the last dispatch, an expand depth, the selected trait, two EventEmit typed event names, the focus target, a maximum height and a direction. EventEmit is a generic type from core that carries the payload shape.

Constants set label size, a route display time of 2400 ms, glyph room, and NONE, an empty ReadonlySet. wireLabelSize estimates a label's width from the text length. toggled returns a new set with a name added or removed, which keeps state updates immutable. activeOf takes the active states given for a trait, or falls back to its running instances.

## State and effects
Lines: 113-247

The component destructures its props and passes the rest through domPassthrough. It keeps many pieces of state with useState: open and closed sets of trait names, the layout, a failure flag, an attempt counter for retry, the hot wire, open self loop lists, whether the route is shown, whether inspecting, and a focus request. Refs hold the root, the host and the latest layout. useMemo computes the steps of the route, and serializes steps and the orbital to JSON keys so effects can depend on a stable string.

select emits a UI event on the event bus when a box is chosen. reveal opens a trait and all its parents by walking the parent chain in a for loop that stops on a repeat, so a cycle cannot hang. pick stops inspecting, reveals, and emits the pick event. useTraitInspector handles hovering and picking. One effect, after the layout changes, finds the target element by data attributes using CSS.escape and scrolls it into view, smoothly unless motion is reduced.

The layout effect calls computeOrbitalLayout, which returns a promise. A local flag named live is set false in the cleanup function, so a late answer after the inputs changed is ignored. This is the standard pattern for async work in effects. Errors are logged and set the failure flag. Another effect shows the route for 2400 ms with setTimeout and clears the timer in its cleanup. Further memos build maps of route steps, traits, active states and the hot transitions for the hovered wire.

```mermaid
flowchart LR
A[orbital] --> B[computeOrbitalLayout]
B --> C[layout state]
D[open and closed] --> B
C --> E[Render]
F[route] --> E
```

## Early returns and derived values
Lines: 249-281

If the layout failed, the component returns an alert with a retry button that bumps the attempt counter, which re-runs the layout effect. If the layout is not ready, a computing message shows. After that the code computes the canvas size with margins, a scale clamped between limits, and CSS transition strings that become none under reduced motion. Small closures answer questions: whether a transition is on the route, whether a state is the next one, whether a transition is guarded, and whether a wire is on the route. shownWires keeps only wires on the route or touching the selected trait, which matches the header's claim.

## Rendering boxes
Lines: 283-378

renderBox is a recursive function: for a layout box it finds its trait, active states and children, and draws an absolutely positioned Box with test attributes, a border that highlights when chosen or fired, and a nested layer color that alternates with depth. Positions are relative to the parent. The head has an optional expand toggle with chevron icons that flip for right to left, and a clickable head with role button, aria pressed and keyboard handling for Enter and Space. It shows a trait glyph, the name, active state chips and the linked entity. Children are drawn by calling renderBox again with depth plus one.

roots and laneBoxes split the boxes, and wirePath picks a rounded path for wires with more than two points, or a plain one.

```mermaid
flowchart LR
A[renderBox] --> B[head]
A --> C[child boxes]
C --> A
```

## The canvas layers
Lines: 380-659

The returned tree has an optional inspect toggle, a themed portal that outlines the inspected element on the page, and a scrolling host with a scaled inner canvas. The canvas has four layers. The first is HTML: group boxes for orbitals, root boxes, labeled lane headings and lane boxes. The second is an svg with three arrow markers and, in a translated group, initial state dots, dotted embed paths, transition edges and event wires. Edges are colored by whether they were fired, hot or next, and wires have a wide transparent path on top for hover and focus.

The third layer is HTML again: pills for transition labels with route step numbers and a guard glyph, labels for wires, and state nodes. A state node shows active highlighting, a double ring for terminal states, and a self loop counter button that opens a list of loop events. The last line sets displayName.

## How the crate uses it
Lines: 658-658

The file exports the focus target type, the props and the component. Other files in the avl folder choose when to mount it; that is defined elsewhere.
