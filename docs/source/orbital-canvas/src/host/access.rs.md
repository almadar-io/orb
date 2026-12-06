## What this file is for
Lines: 1-4
This module of the host folder covers what assistive technology and text input can reach. It begins with use super::star, so it sees everything its parent host module imports, and it adds more methods to SceneHost, which is defined elsewhere in the host module.

## Key modifiers and access actions
Lines: 5-32
KeyMods is a plain struct of four bool fields for shift, alt, ctrl and meta. The derive line gives it Debug, Clone, Copy, Default, PartialEq and Eq, so it is passed by value and all flags default to false.

AccessAction is an enum with four unit variants: Focus, Activate, Increment and Decrement. It derives Copy too. The impl block has as_str, which takes self by value and uses match to return a static string slice for each variant. A match on an enum must cover every variant, so adding a variant forces this function to be updated.

```mermaid
classDiagram
AccessAction <|-- Focus
AccessAction <|-- Activate
AccessAction <|-- Increment
AccessAction <|-- Decrement
```

## The semantic revision and JSON tree
Lines: 34-113
semantic_revision pairs two values, the count of semantic installs and the bit pattern of the page scroll offset, and compares them with the pair kept inside a Mutex called semantic_seen. If they differ, the stored counter is incremented with wrapping_add. A mutex is interior mutability, so the method takes only &self. When a thread panicked while holding the lock, lock returns an error, and unwrap_or_else with PoisonError::into_inner takes the data anyway.

semantic_tree_json uses that revision as a cache key. If the kept JSON was built at the same revision it returns a clone. Otherwise it builds a Vec of JSON objects, one per node, inserting optional fields such as value, checked, caret and href only when they are Some, using if let. The result is stored with the revision. A test-only counter, behind cfg(test), counts builds.

```mermaid
flowchart LR
A[semantic_revision] --> B[semantic_tree_json]
B --> C[cached JSON]
B --> D[semantic_tree]
```

## Tree, text and key input
Lines: 115-156
semantic_tree clones each node of the semantic list and subtracts the page scroll offset from rect y unless the node is fixed, so rects are in current screen position.

text_input, key_input and access_action are thin methods. Each builds a serde_json payload with the json! macro and calls queue_canvas_event with an event name: textInputEvent, keyEvent and accessEvent. That function lives in the events file and does nothing when the canvas did not declare that event name.

## How the crate uses this file
Lines: 156-156
The C API and platform shells call these methods to feed accessibility and keyboard input into the scene, and read the semantic tree JSON when the revision moves. The queued events are later taken with take_scene_events in the events file.
