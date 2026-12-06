## What this file is for
Lines: 1-30

This file holds the kernel methods about trait frames: how a trait's row is keyed, read, written, snapshotted and restored, and how its state is looked up. A frame is the kernel's per trait overlay of an entity's fields. It is another impl block of RuntimeKernel using super::star.

trait_frame_key resolves a trait's linked entity or falls back to the trait name, then asks frame_slot and takes the key. reads_shared_frame looks up the entity definition and returns whether it is marked shared, using is_some_and. The chain of read lock, get, and_then and unwrap_or_else is repeated across this file as the way to turn a trait into its entity type.

## Slots and the intrinsic split
Lines: 31-98

frame_slot returns a pair of frame key and entity id. A shared entity uses a key built with format as dollar shared followed by the entity type, so all its traits share one frame; otherwise the key is the trait name. The id goes through session_eid.

shared_intrinsic_fields returns Option of names for a shared entity that declares intrinsic fields, which are each trait's own frame (gap ORB-540). The question mark after filter returns None otherwise, and then_some turns a boolean into Option. own_frame_slot is the trait's own slot. split_intrinsic divides fields into those the shared frame holds and those the trait's own frame holds, iterating and choosing which side to write with a mutable reference.

state_key returns Option of Cow, a clone-on-write string: borrowed when no session is active and owned when the session fold builds a new string. session_instance_id undoes the session suffix. session_eid appends the current session suffix.

```mermaid
flowchart LR
A[Trait name] --> B[frame_slot]
B --> C[Shared key]
B --> D[Trait key]
B --> E[session_eid]
```

## Reading a trait's entity
Lines: 100-190

read_trait_entity reads the entity for a trait: declared defaults, then the row, then the frame. read_trait_entity_at takes a slot already found, clones the frame from the frames map, merges it over the unframed entity, and for shared intrinsic entities merges the trait's own frame as well. with_store_ask_id adds the ask key as id when the entity has none, only in the step's view. unframed_entity_at merges registry defaults with the row read from the entity source, with carried_rows possibly redirecting the row id. instance_row_at returns the row as an Option of Arc of Value. step_entity_view and step_frame give the view a step would read, for the cascade's visit key.

```mermaid
sequenceDiagram
participant T as Trait
participant R as Registry
participant S as EntitySource
participant F as Frames
T->>R: defaults
T->>S: read row
T->>F: frame overlay
```

## Writing, snapshot and restore
Lines: 192-330

write_trait_frame merges set writes into the frame and never touches the row store. It splits writes if needed, takes the frames write lock, and merges with the existing frame via get, cloned and unwrap_or_default.

snapshot_trait captures a trait's state and entity as a TraitSnapshot. The comment states the lock order, state_manager before trait_definitions before entity_source, and that each lock here is a temporary dropped before the next. restore_trait is the rollback for optimistic commits: it sets the state through the state manager, then replaces the frame, never merges, because the optimistic commit may have added fields. A Null snapshot removes the frame. The loop over an array of two slot and part pairs inserts or removes each.

## State queries
Lines: 332-409

trait_snapshot returns a BTreeMap of every trait's state and dispatch mode. get_state and reset_state work through the state manager. current_state_name returns the live state or else the initial state from StateMachineCore. get_initial_state scans the registered schemas for an inline trait and returns the state flagged initial, or the first one.

## How the crate uses it
Lines: 409-409

These methods are the kernel's one door to frames. Dispatch, rendering and the optimistic path call them. FrameTable and SharedEntity are defined in other modules.
