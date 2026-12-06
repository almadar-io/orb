## What this file is for
Lines: 1-38
This file holds the shared drag and drop settings of the renderer: the sensor setup and the collision strategy. The header says two hooks need the same pointer activation and the same multi container collision strategy: the row reorder hook used by lists and grids, and the canvas insert hook used by the AVL canvas. Keeping the settings here stops the two from drifting and gives one place to tune the feel of dragging.

The imports come from @dnd-kit/core, among them PointerSensor, KeyboardSensor, useSensor, useSensors and three collision detection functions, plus several types imported with the type modifier, and sortableKeyboardCoordinates from @dnd-kit/sortable. The header explains the activation rule, a distance of five pixels so a small tremor does not start a drag, and the collision waterfall: pointerWithin first, then rectIntersection, then closestCorners, where the first non empty answer wins.

## Sensors
Lines: 38-58
ALMADAR_DND_ACTIVATION_DISTANCE is the constant five. useAlmadarDndSensors is a hook, so it follows the rules of hooks, taking a boolean with a default of true and returning an array of SensorDescriptor. It calls useSensors with two useSensor results: a pointer sensor with an activation constraint, and a keyboard sensor whose coordinate getter is the sortable one only when the flag is true, and otherwise undefined options. The canvas hook passes false because it has no sortable rows.

```mermaid
flowchart LR
A[PointerSensor] --> C[useAlmadarDndSensors]
B[KeyboardSensor] --> C
```

## Collision detection
Lines: 60-87
innermostFirst takes the colliding zones and the droppable containers. It builds a Map from container id to its DOM node, and defines depth as the count of other colliding zones whose node contains this one. The comment explains why: pointerWithin ranks by distance to corners, which favours the smaller rectangle, so a zoomed card larger than its wrapper lost to the wrapper. It sorts a copy of the array by depth, deepest first, using the spread operator so the input is not mutated.

almadarDndCollisionDetection is a value of type CollisionDetection, a function type from dnd-kit, written as an arrow function over its args. It returns the innermost sorted pointer hits if any, else the rectangle intersections, else the closest corners.

```mermaid
flowchart LR
A[pointerWithin] -->|empty| B[rectIntersection]
B -->|empty| C[closestCorners]
```

The canvas drag provider in the neighbouring file uses both exports, as does the data list drag hook, defined elsewhere.
