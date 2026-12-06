## What this file is for
Lines: 1-30
This file is the JNI bridge for the renderer on Android. Kotlin declares external functions in a class named OrbitalGameBridge, and the JVM looks for native symbols with long name-mangled names beginning Java_generated_patterns_core_OrbitalGameBridge. This file defines them and forwards each onto the orbital-canvas C ABI. It is the twin of jni_kernel_bridge, which does the same for the kernel. No renderer logic lives here.

Each function turns its JString arguments into CStrings with the helpers in jni_util, calls the canvas C function, and turns the result back into a jstring or jbyteArray. The header explains why: a jstring is an opaque reference and reading it as a C pointer is undefined behavior. Every body also runs under catch_panic from jni_util, so a panic never unwinds into the JVM. The imports bring in the jni types, the long list of orbital_canvas functions, the Canvas type and c_void.

## Android window handling and the symbol list
Lines: 32-92
On Android only, the file declares two foreign functions from the android library, ANativeWindow_fromSurface and ANativeWindow_release, under cfg target_os android and a link attribute. extern C declares functions defined outside Rust, and calling them is unsafe.

native_windows returns a reference to a process-wide Mutex around a HashMap, created lazily with a static OnceLock and get_or_init. It maps a renderer pointer, stored as a usize, to the window pointer acquired for it. The comment explains that the canvas only borrows the pointer, so the bridge must keep the NDK reference alive for the renderer's lifetime and release it exactly once, after the renderer is gone.

JNI_SYMBOLS is a public constant slice of string slices that lists the exported symbols, kept next to the definitions so a test can check it. The comment says there are no free functions exposed, because strings and byte arrays are copied into JVM-owned objects. renderer_of casts a jlong to a pointer to Canvas, which is how Kotlin holds a renderer: as an integer.

```mermaid
flowchart LR
A[Kotlin external fun] --> B[Java_ symbol]
B --> C[jni_util helpers]
C --> D[orbital_canvas C ABI]
```

## Init and destroy
Lines: 94-190
Java_..._nativeInit is declared with extern system, the calling convention JNI expects, and no_mangle, which keeps the exact symbol name. It has a lifetime parameter local for the JNI references. Inside catch_panic it reads the optional url, and on Android resolves the surface through ANativeWindow_fromSurface, while on other hosts it passes null, since the canvas builds a headless renderer there. Two cfg-selected let statements define window_ptr for the two targets. It calls orbital_canvas_init with the sizes clamped by max zero. After init on Android, a failed init releases the window right away, and a successful one records the window against the renderer. The result is cast to jlong, and a panic gives zero.

nativeDestroy removes the recorded window, destroys the renderer first, and only then releases the window. The ordering matters because the wgpu surface needs the window until teardown ends.

## Rendering and state calls
Lines: 192-326
The next functions are thin forwards. nativeSubmit sends a JSON render packet. nativeSetScene sends a scene node and returns 1 or 0, where the reason is read through nativeLastError. nativeRender draws a frame, nativeResize clamps and passes the size, nativeSetScale passes the display density, and nativeSetClock hands over the host frame clock. nativeSetMotion passes the reduced-motion setting and nativeWantsFrames reports whether the host should keep drawing. nativeInput forwards a touch or key event with an optional key string.

A pattern repeats. The closure returns an Option, so the question mark operator inside it exits early on a bad argument. Then outcome.ok().flatten().unwrap_or(0) unwraps the Result of Option into a default. Two layers of failure, a panic and a bad argument, collapse into one default value.

## Strings, scenes and bytes
Lines: 328-473
nativeLastError and nativeTakeEvents call a C function that returns an owned string and convert it with take_c_string_as_jstring, passing orbital_canvas_free_string as the free function. nativeSceneAspect and nativeSceneWidth call orbital_canvas_scene_size with two out parameters, passing mutable references to local floats, and return the aspect ratio or the width, or zero if the scene cannot be mapped.

nativeRenderSceneToRgba renders a scene headless and gets back a pixel pointer and length through out parameters. It builds a slice with std::slice::from_raw_parts, copies it into a Java byte array with byte_array_from_slice, and then frees the C buffer with orbital_canvas_free_rgba. nativeTakeMissingScripts returns scripts that painted text needed but no font covers, and nativeAddFont takes a font file as a byte array, converted by convert_byte_array, plus a script name and face index.

```mermaid
sequenceDiagram
participant K as Kotlin
participant J as JNI fn
participant C as Canvas C ABI
K->>J: JString and ints
J->>C: CString and ints
C-->>J: owned C string
J->>C: free_string
J-->>K: jstring
```

## Remaining calls and the drift test
Lines: 475-560
nativeAssetGeneration returns the asset cache counter so a host knows when to re-measure. nativeZoom forwards a pinch, nativeViewCommand forwards a view button name, and nativeRenderToRgba renders headless to a byte array, returning null when no GPU adapter or packet exists.

The test module has one test, jni_symbols_match_declared_fns. It reads this file's own source with include_str, which embeds a file as a string at compile time, and checks that every name in JNI_SYMBOLS appears as a function definition. A reader will notice that the symbols nativeSetClock, nativeSetMotion and nativeWantsFrames are defined above but are not in the list, so the test does not cover them. The file uses the canvas C functions, which are defined in the orbital-canvas crate, and the Kotlin side is defined elsewhere.
