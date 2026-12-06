## What this file is for
Lines: 1-5
This file declares the types that configure physics simulation presets. Its header calls them configuration for presets. It contains only interfaces, so it adds no code at runtime.

## Bodies and constraints
Lines: 7-24
PhysicsBody describes one body: an id, a position x and y, a velocity vx and vy, a mass, a radius, a color string and a fixed flag. PhysicsConstraint joins two bodies by their numeric index, bodyA and bodyB, with a rest length and a stiffness. Using indexes keeps a constraint plain data, with no pointers between objects.

```mermaid
classDiagram
PhysicsPreset --> PhysicsBody : bodies
PhysicsPreset --> PhysicsConstraint : constraints
```

## PhysicsPreset
Lines: 26-39
PhysicsPreset has an id, translation keys for the display name and the description, and a domain string. Optional fields, marked with a question mark, are a gravity vector, constraints, a background color and a showVelocity flag. The required parameters field is a Record from a name to an object with value, min, max, step and labelKey, which is what a slider needs. Optional means the key may be left out, while the other fields must always be present.

## How the crate uses it
Lines: 39-39
mechanics.ts defines presets of this type, physicsPresets.ts re-exports the types, and the simulation component elsewhere reads these fields. That component is defined elsewhere.

```mermaid
flowchart LR
A[physicsTypes] --> B[mechanics]
A --> C[physicsPresets]
```
