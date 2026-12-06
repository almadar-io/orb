## What this file is for
Lines: 1-42
This file makes the Dioxus renderer a target for the Layer 2 render probe, which lives in orbital_core::client::render_probe. The probe runs a program and asks a renderer target whether it supports each pattern the program uses.

DioxusTarget is a struct holding a DioxusPatternRegistry. new builds it with default_registry, and a Default impl calls new, the usual pattern to satisfy the clippy rule that a type with new and no arguments should be Default. The RenderTarget trait, defined in core, is implemented with supports, which asks the registry whether a pattern is complete, and is_stub, which asks whether it is a stub. On native non wasm builds it also implements probe_game_canvas by calling paint_game_canvas. Cfg attributes can sit on a single method inside a trait impl.

```mermaid
classDiagram
RenderTarget <|-- DioxusTarget
DioxusTarget --> DioxusPatternRegistry : holds
```

## The test
Lines: 44-80
The test module builds a target and shows that pattern-tile is supported by the registry but partial, so the probe sees it as not supported and as a stub. It then creates a small program from JSON with serde_json::from_value, and probes it. The report lists pattern-tile as stubbed while the renderer coverage verdict has no offenders. The test needs native features.

## Painting a game canvas
Lines: 82-149
paint_game_canvas builds a render packet for a pattern, draws one frame through the headless wgpu path, and checks the result. The doc comment says a missing GPU is a Skip and not a Fail. GameCanvasOutcome has Pass, Skip and Fail cases, defined in core.

A match on the pattern name uses a guard: scene patterns are mapped with map_scene after the type is inserted into the JSON node, mini-map uses its own mapper, and anything else is a Skip. An empty packet fails. Canvas::new_headless builds the renderer, and render_packet_to_rgba returns bytes that are compared with width times height times four. The error match separates NoAdapter and DeviceRequestFailed, which skip, from other errors, which fail.

```mermaid
flowchart LR
A[props] --> B[mapper packet]
B --> C[headless render]
C -->|right size| D[Pass]
C -->|no GPU| E[Skip]
C -->|wrong| F[Fail]
```

The render probe in core calls this target, and the registry module provides default_registry.
