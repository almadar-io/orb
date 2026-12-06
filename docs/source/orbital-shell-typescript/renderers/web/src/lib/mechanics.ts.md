## What this file is for
Lines: 1-1
This file holds three physics presets for a mechanics lesson. It imports the type PhysicsPreset from physicsTypes.ts and exports three constants of that type. It contains no functions, only data, and the shape of the data is defined in the imported file.

## Projectile motion
Lines: 3-19
projectileMotion has an id, translation keys for its name and description, the domain natural and a gravity vector of 9.81 downward. Its two bodies are a ball with a starting velocity and a fixed heavy ground. Each body has a position, velocity, mass, radius, color and a fixed flag. The flag showVelocity is on. The parameters object gives launch angle, velocity and gravity as sliders, each with value, min, max, step and a label key. Using keys instead of text lets the interface translate the labels.

## Pendulum and spring
Lines: 21-55
pendulum has a fixed pivot and a swinging bob joined by a constraint, an object that holds the distance between bodies A and B, given by their indexes in the bodies list, with a length and a stiffness. Its sliders are string length, mass and gravity. springOscillator sets gravity to zero, anchors one body, hangs a mass from it with a softer stiffness, and offers stiffness, mass and damping sliders. Each preset is a plain object literal checked against the PhysicsPreset type by the compiler.

```mermaid
flowchart LR
A[PhysicsPreset] --> B[projectileMotion]
A --> C[pendulum]
A --> D[springOscillator]
```

## How the crate uses it
Lines: 55-55
Physics components elsewhere in the renderer load these presets and run a simulation from them. Those consumers are not in this file, and the fields they read are those declared in physicsTypes.ts.
