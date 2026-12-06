## What this file is for
Lines: 1-116

This file lets the Android shell embed the Orbital kernel. The kernel is Rust code in orbital-core, built into the native library orbital_ffi. Kotlin reaches it through JNI, and this file holds both the raw declarations and a typed wrapper around them. The header comment says the external functions map to symbols in jni_kernel_bridge.rs, which forward to a C ABI named orbital_kernel_*.

OrbitalKernelBridge is a Kotlin object whose init block loads the library. Each external fun is a body-less declaration linked to native code. A kernel is identified by a Long handle, a pointer-sized integer that Kotlin cannot dereference. The functions cover the kernel's life: nativeInit and nativeInitFromFile create a handle, nativeInstallLanguage installs bundled language data, and nativeDestroy frees it. Then come nativeDispatch for one event, nativeApplyServerResponse to fold a server reply, nativeRestore for optimistic rollback, nativeFramesSince, nativeTick, nativeFrame with pause and resume for the native tick clock, nativeGetState, nativeSnapshot, nativeResolveRows, theme and on-screen reporting, nativeSeed, and nativeMount and nativeRemount. Results travel as JSON strings, and a null return means failure with the reason available from nativeLastError.

```mermaid
flowchart LR
A[OrbitalKernel] --> B[OrbitalKernelBridge]
B --> C[orbital_ffi library]
C --> D[RuntimeKernel]
```

## Wire models and the frame view
Lines: 117-186

The wire types are generated from orbital-core into a separate file, KernelWire.kt, so this file only gives them host names with typealias, which is a second name for an existing type. Two extension properties, trait and event, name the two parts of a pair. The extension property isSnapshot on KernelFrameDelta is true when the delta starts from version zero and its first operation is clear.

KernelFrameApply is an enum with APPLIED, STALE and GAP. KernelFrameView holds the frames a painter has: a session id, a version and a map from frame name to JSON object. Each has a private setter, so only the class writes them. The apply function checks the delta against the held session and version, returns STALE for an old delta and GAP when versions do not connect, and otherwise stores the new version. It then walks the operations with a when on the operation name: clear empties the map, del removes a frame, put adds one and set merges fields. The maps are immutable, and each change builds a new map with plus or minus, so a reader holding the old map is not disturbed. The comment says the kernel owns the reconciliation; the host only holds the result.

KernelResolvedTheme is a serializable data class. It keeps mode as a raw string so an unknown value cannot break decoding.

```mermaid
stateDiagram-v2
Empty --> Held : snapshot delta
Held --> Held : APPLIED
Held --> Held : STALE ignored
Held --> Empty : GAP needs snapshot
```

## Errors and results
Lines: 187-216

KernelWireException is a sealed class with two cases: Native, when the kernel itself reported an error, and Decode, when the answer is not the expected wire type. A private KernelErrorWire class models an error JSON object. KernelFrameOutcome is a sealed class with Idle (an object), Fired and Failed (data classes), so a caller must handle all three. KernelSnapshot is a data class with states, an optional theme, and optional canvas theme and motion JSON. A private top-level kernelJson is configured to ignore unknown keys, which lets older hosts read newer wire shapes.

## The OrbitalKernel class
Lines: 217-363

OrbitalKernel has a private constructor taking the handle, so the only way to get one is the companion functions create and createFromFile, which return null when the native handle is 0. initError and installLanguage also live in the companion object. Nullable return types make failure part of the signature.

Two private helpers do the common work. answer turns a null raw string into a thrown Native exception using lastError. decode is an inline function with a reified type parameter; reified lets it use T at run time, here for decodeFromString and the class name. On a serialization failure it first tries to read the text as a kernel error object, and otherwise throws Decode.

The public methods are thin: dispatch, applyServerResponse, framesSince, restore, tick, frame, framePause, frameResume, tickCount, state, snapshot, resolveRows, setThemeMode, setTraitOnScreen, seed, remount and mount. frame wraps decode errors into Failed rather than throwing. snapshot and resolveRows declare small local serializable classes named Wire inside the function. resolvingRowSets recurses over a JSON tree with a when on the node type and replaces each node marked with the rowSet flag by the resolved rows; the comment says an unresolvable marker throws rather than yielding an empty list. remount and mount send trait names as JSON.

The generated view model, defined elsewhere, owns one OrbitalKernel and drives dispatch and server responses through it.
