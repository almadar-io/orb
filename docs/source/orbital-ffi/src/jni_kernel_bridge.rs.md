## What this file is for
Lines: 1-31
This file is the JNI bridge for the kernel on Android. Kotlin's OrbitalKernelBridge class declares external functions, and this file defines the matching Java_generated_patterns_core_OrbitalKernelBridge symbols. Each one forwards onto the orbital_kernel C ABI in the crate's kernel_c_api module. It is the twin of jni_bridge, which does the same for the renderer. No kernel logic lives here.

Every function converts its JString arguments into CStrings using jni_util, calls the C function and converts the result into a jstring or jlong. The header repeats the two safety points: a jstring is not a C pointer, and every body is wrapped in catch_panic so panics never reach the JVM. The imports list the C functions used, the jni types, and the jni_util helpers.

## The symbol list and handle conversion
Lines: 33-72
KERNEL_JNI_SYMBOLS is a public constant slice of strings naming the exported symbols. It sits beside the definitions so the tests, and the iOS and Android bridge emission tests elsewhere, can read it instead of keeping a hand-typed copy. There is no free function in the list, because each result is copied into a JVM-owned string and the C string is freed inside the call.

handle_of turns a jlong, which is how Kotlin holds a kernel handle, into a mutable pointer to OrbitalKernelHandle. A cast between an integer and a raw pointer is allowed in Rust without unsafe, but using the pointer is unsafe.

## Init and teardown
Lines: 74-124
nativeInitFromFile reads the resolved schema from a path on the native side, so a large program never becomes a JVM string. It reads the file with std::fs::read, turns the bytes into a CString, and calls orbital_kernel_init. Question marks on Option return early on a bad argument, and a failed init gives zero. nativeInit does the same from a schema string. Both return the handle cast to jlong, and zero means failure, because no handle exists yet to report a last error through. nativeDestroy calls orbital_kernel_destroy under catch_panic.

The functions use extern system, the JNI calling convention, with a lifetime parameter local on the JNI references, and no_mangle so the symbol name stays exact.

```mermaid
flowchart LR
A[nativeInit] --> B[orbital_kernel_init]
C[nativeInitFromFile] --> B
B --> D[handle as jlong]
E[nativeDestroy] --> F[orbital_kernel_destroy]
```

## Dispatch, restore and frames
Lines: 126-298
nativeDispatch takes a handle, a trait name, an optional entity id, an event and an optional payload. Required strings use required_cstring and optional ones use optional_cstring. For an optional argument it passes a null pointer when the value is absent, using as_deref and map_or, which turns an Option of CString into a pointer. The result is copied into a jstring by take_c_string_as_jstring with orbital_kernel_free_string.

nativeApplyServerResponse applies a server answer with an optional already-delivered list. nativeRestore restores a trait snapshot. nativeFramesSince returns the frame delta a painter at a given point needs, clamping the negative value with max. nativeTick runs a named tick. nativeFrame advances the native clock to a time in milliseconds, and returns null when no tick fired. nativeFramePause and nativeFrameResume pause and resume it.

All of them end with outcome.ok().flatten().unwrap_or(null) or a similar default, so panics and bad arguments both become a null result for Kotlin.

## Queries and mounting
Lines: 300-464
nativeOutstandingStrings returns a counter of C strings not yet freed, useful for leak checks. nativeTickCount returns how many ticks are declared. nativeGetState reads a trait's state, nativeSnapshot reads every trait, and nativeResolveRows resolves a saved row set reference. nativeSetThemeMode, nativeSetTraitOnScreen and nativeSeed pass settings through, with a jboolean compared with not equal to zero to make a Rust bool. nativeMount and nativeRemount send a JSON list of traits.

The one case with no wrapper doc is nativeRemount, which follows nativeMount in the file. The doc comment above nativeMount says Remount, but the function defined there is Mount, a small mismatch in the comments.

## Errors, language and the tests
Lines: 466-579
nativeLastError always returns a non-null string, empty when nothing failed, because the C function never returns null and Kotlin's type is non-optional. nativeInitError says why the last init returned zero. nativeInstallLanguage installs a bundled language file and returns null on success, or the reason, using let-else to return a string error for a null argument.

There are two tests. The first reads this file's source with include_str and checks that every name in KERNEL_JNI_SYMBOLS is defined as a function. The second walks crate::kernel_c_api::KERNEL_C_SYMBOLS and, for each C symbol except free_string, builds the expected JNI name. A nested helper, native_suffix, turns names like apply_server_response into nativeApplyServerResponse by splitting on underscores and upper-casing the first letter of each part. It then asserts the JNI list contains that name. So adding a C function without a JNI forwarder fails the test.

The Kotlin classes and the C functions are defined elsewhere. The bridge emission tests for the platform shells read KERNEL_JNI_SYMBOLS from this file.

```mermaid
stateDiagram-v2
[*] --> NoHandle
NoHandle --> Live : nativeInit returns nonzero
NoHandle --> NoHandle : nativeInit returns zero
Live --> Live : dispatch frame tick
Live --> Destroyed : nativeDestroy
Destroyed --> [*]
```
