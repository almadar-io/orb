## What this file is for
Lines: 1-32
This module is the native mount surface for the Dioxus backend, the Blitz path that replaces browser DOM rendering. The doc comment says the schema pipeline, kernel circuit, pattern registry and root App are the same as the web shell, and only painting differs: Blitz resolves CSS with Stylo, lays out with Taffy, shapes text with Parley and paints with wgpu and vello. CSS arrives through document::Style head elements, so the Tailwind build works unchanged.

The file begins with a cfg attribute so it exists only with the native feature on a non wasm target. REDUCED_MOTION and MOTION_CHANGED are static AtomicBool values, which are thread safe flags changed without a lock. reduced_motion reads one with Ordering::Relaxed, a memory ordering that makes no promise about ordering with other memory, which is enough for a standalone flag. set_reduced_motion uses swap and wakes the layout only when the value really changed.

## Platform specific functions
Lines: 34-66
Several functions exist only on one operating system, selected by cfg target_os. On macOS, system_reduced_motion asks NSWorkspace for the accessibility setting. On Android, set_android_app, first_frame_presented and android_is_editable_at forward to blitz_shell. Attribute based conditional compilation removes the code on other platforms at compile time.

register_bundled_files takes the text of bundle-files.json and a read function. The parameter is impl Fn(&str) -> Result<Vec<u8>, String>, a generic closure bound. It parses the list into BundledFiles, reads each carried file, and registers the bytes under the file's URL with orbital_canvas::asset::register_asset, so the canvas never downloads them. It returns how many files it registered or an error string.

## Starting the app
Lines: 68-141
start takes the schema, an optional lazy source, the CSS texts and a window title. The lazy source is an Option of Arc of dyn LazySource, a shared trait object, which allows any type that implements the trait to be used. It calls shell::mount_schema, optionally sets the lazy source through shell::with_core, logs with tracing::info and calls open_window. start_server does the same with a server bridge when the native-http feature is on.

open_window stores the CSS in a thread local, sets reduced motion on macOS, builds window attributes and a Config with the embedded font context, and installs a layout hook, a visibility hook and a frame hook. The frame hook runs on every frame: it refreshes reduced motion, repaints if motion changed, lets a remote frame driver run if enabled, and otherwise drives the kernel's tick clock with shell::drive_ticks and pokes a re-render if anything advanced. Then it calls dioxus_native::launch_cfg, which blocks until the window closes, and removes the hooks.

```mermaid
flowchart LR
A[start] --> B[mount_schema]
A --> C[open_window]
C --> D[frame hook]
C --> E[launch_cfg]
D --> F[drive_ticks]
```

## Driving from outside
Lines: 143-159
send_event drives one event through shell::drive_event and then pokes a re-render. snapshot and current_state return the render state as JSON and the active state name by calling shell functions. The comments say they mirror the web functions of the same names, so the two hosts expose the same surface.

## Tests and how the crate uses it
Lines: 161-177
One test registers a carried font file under its URL with a read closure that only knows one path. It checks that one file is registered, that the bytes are available without a fetch, that no face is loading, that a missing file is an error, and that an empty list registers none. Other files in the crate call start or open_window to open a window, and catalog.rs and app.rs supply the components and the shared cells this file uses.
