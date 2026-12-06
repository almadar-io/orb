## What this file is for
Lines: 1-30
fx.ts defines the shared contract for short-lived visual effects such as hits, bursts and floating text. The header explains the design. One descriptor, FxItem, feeds two render paths: a canvas layer for game worlds and a DOM overlay for screen effects. Neither path decides a look from the effect's name. The look comes from typed fields and from a preset table declared by the consumer in its own configuration. Lifetime belongs to a separate mechanic, and the renderers only derive progress from timestamps. Scatter is seeded from the item id so painting is deterministic, with no random numbers.

The only import is kernelEvaluator and the ScenePos type from the core package. The first three exports are string unions: FxSpace with world and screen, FxOverlayKind with six screen effects, and FxProceduralShape with four world shapes.

## FxItem and FxPreset
Lines: 31-110
FxItem is an interface for one live effect. Only id, type, x and ttl are required, and everything else is optional with a doc comment, so older producers still compile. It has a position, z and y, a message, remaining life ttl, maxTtl, bornAt, space, effect, color, size, three drift velocities, particleCount and an animation name.

FxPreset is the matching row of a consumer vocabulary: a type key plus color, color2, size, shape, count, glow, and required gravity, vx, vy and vz. An interface lets optional and required fields mix, and the comment says item fields always win over the preset.

```mermaid
classDiagram
FxItem <|-- FxView
FxPreset --> FxView : merged under item
FxOverlayItem --> FxItem : screen rows
```

## FxOverlayItem and FxView
Lines: 112-169
FxOverlayItem is the screen-space version. It has no ScenePos, and its x and z are fractions of the viewport. The comment says this absence keeps the overlay out of the canvas-drawable capability.

FxView extends FxItem with preset-only fields. Interface extension adds fields to everything in the parent. resolveFxView takes an item and an optional preset array and returns an FxView. It does no merging itself: it serializes both to JSON, calls the kernel evaluator's resolveFxView, and parses the result with a type assertion. That follows the repo rule that semantics live once in the kernel and hosts carry them.

## Lifecycle
Lines: 171-199
FxLifecycle has lifeMs, ageMs, a progress fraction and a fade fraction. fxLifecycle takes an object with ttl, maxTtl and bornAt, the current epoch time and the tick length, and again delegates to the kernel by JSON. The comment explains the two modes: smooth wall-clock age when bornAt and a clock exist, and a stepped fraction from ttl otherwise. fxHash01 delegates a deterministic hash from a seed and a salt to the kernel.

## Confetti model
Lines: 201-262
ConfettiParticle describes one particle: id, color, left percent, delay, angle, distance, rotation and size. CONFETTI_COLORS is an array of CSS variable strings and two color names.

createConfettiParticles builds an array with Array.from using a length and a mapping function. Each field is derived from fxHash01 with the seed and a salt of seven times the index plus a small offset, scaled into a range, so the same seed always yields the same burst. CONFETTI_BURST_KEYFRAMES is a template literal holding CSS for a confetti-burst animation that reads custom properties for travel and rotation.

## How the crate uses it
Lines: 262-262
ConfettiEffect in the same folder imports createConfettiParticles, ConfettiParticle and the keyframes. The canvas and overlay renderers, defined elsewhere, consume the types and the resolve and lifecycle functions.
