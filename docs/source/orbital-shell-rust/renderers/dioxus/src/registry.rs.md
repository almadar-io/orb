## What this file is for
Lines: 1-11
This file holds the registry that maps a pattern name to the Dioxus renderer that draws it. The header says a later registration replaces an earlier one with the same name, and a pattern with no renderer gets a declared unsupported-pattern error, never a silent placeholder.

It sits at the center of the Dioxus renderer crate: every renderer file implements a trait from the renderer module, and this registry is where they are collected and looked up. The imports bring in the Dioxus prelude, the core Value type, a HashMap and Arc.

## Shared attributes and entry animation
Lines: 13-127
shared_root_attrs returns a Vec of Dioxus Attribute values for a pattern's root element, and shared_root_attrs_with_defaults does the work. A small closure named field first looks in the props object and then in a list of defaults, using or_else, so authored values beat defaults. Three loops then copy string attributes such as id, aria-label and role, boolean aria attributes as text, and tabIndex only when it is minus one or zero. A last loop forwards any prop whose name begins with data-, converting strings, ints and bools to text and skipping the rest with continue.

data_attr_name turns a runtime string into a static string, which Dioxus attributes need. It keeps a static OnceLock holding a Mutex around a HashSet, and for a new name it calls Box::leak, which deliberately never frees the string so it can be static. Each distinct name leaks once, so the cost is bounded.

entry_props reads the enter and enterDelay fields of a spec. When present, it removes them from a cloned map and adds the class names almadar-enter-fade, rise, scale or slide, and a delay class from one to eight. The pattern with an at sign binds the matched string while checking it is one of four names, and a range pattern checks the delay.

```mermaid
flowchart LR
A[props] --> B[shared_root_attrs]
C[defaults] --> B
B --> D[Attribute list]
A --> E[entry_props]
E --> F[className with enter]
```

## The stubbed list and the unsupported answer
Lines: 129-248
RENDERER_ID and CODE_PATTERN_UNSUPPORTED are public constants naming this renderer and the error code. STUBBED_PATTERNS is a public slice of names whose full shared contract is not proven yet. Most of them draw the unsupported answer, and some have a working body that the render probe still counts as incomplete. Another crate's tests guard this list.

unsupported_pattern_message builds the message with format! and env!, which reads the package version at compile time. A static set remembers which patterns were already logged, so the warning prints once per pattern, because the client renders every frame. A poisoned lock falls back to true through unwrap_or.

UnsupportedDioxusRenderer is a private struct that implements DioxusPatternRenderer. Its pattern_name is a star, and its render reads the type from the props and returns a div with role alert, a data-code attribute and the message.

## The registry type
Lines: 250-368
DioxusPatternRegistry derives Clone and holds an Arc of a HashMap from name to an Arc of a trait object, plus a fallback renderer. Arc makes cloning the registry cheap. A manual PartialEq compares the two Arcs by pointer with Arc::ptr_eq, which makes the registry usable as a Dioxus prop without comparing every renderer.

new makes an empty map with the fallback. register boxes in a renderer and uses Arc::make_mut, which clones the map only if it is shared, then inserts by name, replacing any previous renderer. register_unique asserts the name is free first. coverage returns sorted names, supports, is_partial, is_complete and is_stub test membership in the map or in STUBBED_PATTERNS. get_renderer returns a reference to a trait object, with the fallback when the name is unknown.

render_spec is the main entry. A spec that is an array renders each element. Otherwise it reads the type, finds the renderer, and calls it with the spec, or with the props rewritten by entry_props when entry animation is declared. The recursion passes self down, which needs only shared borrows.

```mermaid
sequenceDiagram
participant C as Container renderer
participant R as Registry
participant L as Leaf renderer
C->>R: render_spec child
R->>L: render props
L-->>C: Element
```

## The default registry
Lines: 370-420
default_registry builds the registry the client ships. It registers the generated core and game sets, then on native non-wasm builds the hand written game overrides and the atlas renderers, which win by name because they are registered last. Several registrations sit behind cfg attributes for research features such as video, audio and drag, so those renderers exist only when the feature is on. The video frame and activity rail renderers are always registered.

```mermaid
flowchart LR
A[core register] --> E[default_registry]
B[game register] --> E
C[game overrides] --> E
D[atlas renderers] --> E
```

## Tests and the Default impl
Lines: 422-580
The tests check entry_props class building, that none and an unpaired delay add no class, that every data attribute is forwarded and a key like datatype is not, that accessibility values come out in order with tabindex, and that authored values beat defaults. One test checks that nine unproven patterns are supported but partial. Another uses should_panic with an expected message to show a duplicate registration is rejected. A final cfg gated test checks the audio cue.

A manual Default impl at the end calls new. Other files call default_registry and render_spec, and probe_target.rs uses is_complete and is_stub.
