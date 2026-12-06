## What this file is for
Lines: 1-23
This file declares draw-group, the container among the drawable atoms. A hero token made of a cloak, a head and a sword travels as one node: the host paints the group by moving to its projected position, applying scale, rotation and opacity, and then painting each item through the normal dispatch.

The comment explains that items is a plain data prop and not children, because the slot renderer treats children specially. It says both the 2D and the 3D backend paint a group, and that nested groups with rotation and animation form a chain of bones.

The imports include useContext from React and DrawableRegistryContext from the drawable registry. DrawMeshAnimation is imported as a type from the sibling DrawMesh file, which shows the two atoms share one animation shape.

```mermaid
flowchart LR
A[DrawableBase] --> B[DrawGroupProps]
C[DrawMeshAnimation] --> B
D[DrawGroupTarget] --> B
B --> E[DrawGroup]
F[DrawableRegistryContext] --> E
```

## The group props
Lines: 24-54
DrawGroupProps extends DrawableBase and fixes type to the literal draw-group. It has position, scale, rotate for in-plane rotation, rotation as an x, y, z tuple of radians, bone, skeleton, animation, opacity, clip, target and items.

Bone and skeleton make a group part of a rig. A group with a bone name can be bound by a skin block of a mesh. Names resolve within the nearest enclosing group that has skeleton set to true, so several copies of one rig do not clash. The comment separates bone from id, which is the hit-test handle.

Clip takes an SVG path in the group's local units. Items is an array of DrawableNode, a type defined in paintDispatch, so the type is recursive: a group holds nodes that can be groups.

## The render target
Lines: 56-66
DrawGroupTarget describes an offscreen texture. It has an id, a width and height in pixels, and an optional live flag. The comment says a sprite names it with texture target:id, a shader material can sample it, and a cycle of targets reading each other is a scene error. Without live it repaints only when its items change.

## The helper and the component
Lines: 68-82
isAnimatedGroup returns a boolean. It wraps the test in Boolean so a missing animation gives false, then checks that the duration is above zero and that there is at least one keyframe.

DrawGroup calls useContext to read a registration function. If one exists, because the component is a React child of a draw host such as Canvas2D, it calls register with a copy of the props with type fixed to draw-group. The hook call comes before any condition, which obeys the rule of hooks. The component renders null in every case.

```mermaid
sequenceDiagram
Canvas2D->>DrawGroup: renders as child
DrawGroup->>DrawableRegistryContext: register descriptor
Canvas2D->>Canvas2D: paints the group
```

The component is therefore a descriptor channel, not a view. The side effect during render is simple but depends on the host to deduplicate.

## How the crate uses it
Lines: 82-82
The file ends with a default export. Who calls isAnimatedGroup is not in this file. The 2D and 3D painters and the registry that supplies the context live elsewhere in the renderer.
