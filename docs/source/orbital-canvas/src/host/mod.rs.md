## What this file is for
Lines: 1-17
This is the root of the host module of orbital-canvas. It defines what a host embeds: a Canvas that owns a GPU device and surface, and a SceneHost that holds the mapped scene with its input, scroll, clock and the events it sends back. Its imports bring in the crate's mappers, packet types, renderer, asset and scene3d modules, and the spring module.

InputEvent is a plain struct with a derived Debug and Clone, holding an event type string, x and y, a button number and an optional key. It is the item the C ABI queues for the next render tick.

## The SceneHost struct
Lines: 19-137
SceneHost is a large struct, mostly pub(crate) fields so the child modules reach them but outside code only uses methods. The fields fall into groups: the last packet and cached packets, the viewport and density, the scene document, the regions for taps, drags and pointer events, the clock and motion flag, the 3D view, springs, measured sizes and the semantic tree, report memory such as direction_reported, and the page scroll.

Several caches sit behind std::sync::Mutex, such as settled, prepared and settled_drawables, so methods taking only &self can fill them: interior mutability. Fields behind cfg(test) are atomic counters that tests read to prove how often work happened. Liveness parts are stored in a HashMap keyed by an address with a Weak pointer, so an entry does not keep a dropped drawable alive.

```mermaid
classDiagram
SceneHost --> GameRenderPacket : packet
SceneHost --> SceneDoc : scene
SceneHost --> PageScroll : page_scroll
SceneHost --> SpringBank : springs
SceneHost --> Scene3DView : view3d
SceneHost --> Liveness : liveness
```

## Construction and scene setting
Lines: 139-327
Default delegates to new, which fills every field with an empty or neutral value: density 1.0 and motion allowed.

refresh_assets remaps the scene when the asset generation moved. Small getters return the scene node, the frame and the viewport. submit replaces the packet directly and clears every scene-derived list, writing through get_mut on a Mutex, which needs no lock because it takes &mut self.

set_scene takes anything that converts into an Arc of JSON, using impl Into. It decides between a split document, where drawables are kept apart, and a whole one. Arc::try_unwrap avoids a copy when it holds the only reference. set_scene_text parses text instead. set_scene_doc is the core: it clones the spring bank and retargets it, uses std::mem::replace to swap it in, and restores the old bank if mapping fails. On success it reads liveness, hands the old scene to retire, and installs the mapped result.

```mermaid
sequenceDiagram
participant H as host
participant S as set_scene_doc
participant M as map_scene
participant I as install
H->>S: doc
S->>M: map
M-->>S: mapped scene
S->>I: install
```

## Installing a mapped scene
Lines: 329-415
map_scene applies the springs to the document, then calls map_scene_doc_with with the viewport in logical points and the scene memory. install retires the previous cached packets so they are freed on a background thread. It looks for a Scene3D command with find_map. If one exists it creates or updates the Scene3DView with reduced motion, follow, and a ground extent that is set only when the scene can pick the ground. Without one the view is dropped.

The rest copies hits, drags, pointer regions, text hits, measured sizes and semantic nodes from the mapped scene, counts installs, and clamps or resets the page scroll. It finishes by running the report methods defined in the events module.

## Size and density, and the module list
Lines: 417-475
set_scale and set_surface reject a scale that is not finite and positive, returning Err with a message and leaving the old value in force. set_viewport clamps each side to at least one pixel with max. All of them call relayout, which maps the stored scene again.

The file ends by declaring the child modules: access, audit, canvas, events, frame, pointer, retire and scroll. It re-exports most with pub use of the glob, the scroll items only with pub(crate) use, and events, frame and retire stay private. A tests module exists under cfg(test). Everything above is used by the C API and by native shells that hold a Canvas or a SceneHost.
