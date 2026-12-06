## What this file is for
Lines: 1-8
This file keeps what the walk produced for each top-level drawable, across mappings of one scene. A drawable that is unchanged in an unchanged walk context is replayed from the cache instead of walked again. The indexes it stores into the command and semantic lists are kept relative to where the drawable began and shifted to where it lands now. The file starts with use super::*, taking in the parent module's names, plus HashMap and Arc.

## The SharedDrawable trait
Lines: 9-39
SharedDrawable is a trait with three methods: value returns a reference to the JSON Value, shared returns an optional reference to an Arc of it, and to_shared makes or clones an Arc. It is implemented for Value and for Arc of Value. A plain Value has no shared handle, so shared gives None and to_shared clones the data into a new Arc. An Arc version gives Some, and to_shared just clones the pointer. The point of the trait is that a caller can pass either form and the cache can tell an unchanged drawable from a changed one by comparing pointers with Arc::ptr_eq, not by comparing the contents. Methods in a trait are called through a generic bound D: SharedDrawable, and each type supplies its own code.

```mermaid
classDiagram
SharedDrawable <|-- Value
SharedDrawable <|-- ArcValue
DrawableCache --> SharedDrawable : uses
DrawableCache --> Segment
```

## Context and segments
Lines: 41-95
WalkContext holds everything the output depends on besides the drawable: size, zoom, camera, projector scale, base offset, projection, and an asset generation and a font generation, since sprite sizes and text layout read the assets and fonts loaded so far. It derives Copy and PartialEq, so two contexts compare in one expression.

Segment is the output of one walk, with the node as an Arc, the draw commands, regions, measured values, text hits, semantic nodes, texts, labelled and valued lists, pinned pairs, animations and live 3D scenes. It also stores the semantic count it began at when order depends on paint position, the resolved offset, the clock it was walked at and the instant it stops moving with the clock. DrawableCache holds an optional context and a HashMap from key to Segment, plus a public count of reused drawables. The key function uses the id of the drawable when it has one and its index otherwise.

shift_animation moves an animation's command indexes by a signed amount. A closure shift changes a usize through casts to isize and back, and it shifts the first path entry if there is one, else the first and end values.

## Replaying a cached drawable
Lines: 108-157
begin takes a context and clears all segments when it differs from the stored one, so a new context makes every kept output stale. replay is generic over D with the SharedDrawable bound. It looks up the segment by key, returning false when none exists. It decides whether the drawable is the same by pointer equality, and otherwise by comparing the values deeply. When equal by value but not by pointer, it stores the new Arc, so the next mapping matches by identity.

It returns false if the node changed, if the segment was walked at a clock before the moment it stops moving, if the offset differs, or if its order depended on paint position that moved. Otherwise it appends clones of everything the segment holds to the output and the gathered lists, adding the start indexes to the stored relative ones, and counts the reuse. Gathered is a struct defined in the parent module, and it collects the walk results for the whole scene.

```mermaid
sequenceDiagram
Mapper->>DrawableCache: replay node index
DrawableCache->>Segment: same and still valid
Segment-->>DrawableCache: stored output
DrawableCache-->>Mapper: true or false
```

## Walking and storing
Lines: 159-239
walk first computes the clock it is walked at, infinite when the scene has settled, and the instant it stops moving, from clocked_span in the animation module. It records the starting length of every output list, takes the texts, labelled and valued maps out of gathered with std::mem::take, so that this drawable's own entries are collected apart, and calls the parent walk function. If an offset is given, it moves the output to that origin. std::mem::replace puts the outer maps back and merges the drawable's own entries in. The walk result is checked after the restoring, so the maps are restored even on error. The attribute allow clippy::too_many_arguments silences a lint for the long parameter list.

Then, if the drawable made an unnamed 3D scene or pinned indexes went backwards, the segment is removed and not cached, because a replay elsewhere would not keep what depended on its position. Otherwise it builds a Segment by slicing each list from its starting length and converting indexes to relative ones by subtracting the starts, then inserts it under the key.

## How the crate uses it
Lines: 1-240
The scene mapper in the parent module keeps one DrawableCache for a scene. It calls begin with the current context, then for each top-level drawable calls replay and, when that returns false, walk. The count in reused tells a caller how many drawables were not walked again.
