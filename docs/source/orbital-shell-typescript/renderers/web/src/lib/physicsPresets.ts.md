## What this file is for
Lines: 1-5
This file is the public entry for the physics presets. It forwards the preset types from physicsTypes.ts and the three preset values from mechanics.ts, so callers import from one place. It also adds a list of all presets.

## Re-exports
Lines: 1-2
The first line re-exports the types PhysicsPreset, PhysicsBody and PhysicsConstraint with the export type form, which is erased at compile time. The second re-exports projectileMotion, pendulum and springOscillator by name. A re-export does not make the names available inside this file, which is why the next lines import them again.

## ALL_PRESETS
Lines: 4-11
The file imports the three values and the PhysicsPreset type, then exports ALL_PRESETS, an array of PhysicsPreset in the order projectile, pendulum and spring. Components that show a picker of presets can map over this list. The presets themselves are defined in mechanics.ts and their shape in physicsTypes.ts.

```mermaid
flowchart LR
A[mechanics] --> B[physicsPresets]
C[physicsTypes] --> B
B --> D[ALL_PRESETS]
```

## How the crate uses it
Lines: 11-11
Physics lesson components elsewhere in the renderer import from this file instead of reaching into mechanics.ts, so more preset files could be added to ALL_PRESETS without changing their imports.
