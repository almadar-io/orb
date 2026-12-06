## What this file is for
Lines: 1-39

This file is the Kotlin side of the JNI bridge to the orbital-canvas renderer. All GPU drawing lives in a native library, liborbital_ffi.so, and this file declares how Kotlin reaches it. The functions marked external map to symbols emitted by the Rust crate orbital-ffi in jni_bridge.rs, as the header comment says.

OrbitalGameBridge is a Kotlin object, which is a singleton created on first use. Its init block calls System.loadLibrary once. The comment explains that Android ignores a repeat load of an already-loaded library, so the kernel bridge loading the same library is harmless.

## The native function surface
Lines: 40-152

Each external fun is a declaration with no body; the JVM links it to a native symbol at run time. The functions take a Long renderer pointer, which is how Kotlin holds a Rust object it cannot see into. nativeInit binds a renderer to a Surface and returns the pointer, nativeDestroy frees it.

Scene functions come next. nativeSetScene hands the renderer a canvas node as JSON and returns 1 when accepted. nativeRender draws a frame, nativeResize reports new dimensions, nativeSetScale sets display density so the scene lays out in logical points, nativeSetClock passes the host frame clock, and nativeSetMotion allows or forbids animation. nativeWantsFrames tells the host whether to keep a frame loop going. nativeInput forwards touch and key events and returns whether they were consumed, and nativeTakeEvents drains the events that taps queued as a JSON array.

Helper queries follow: nativeSceneAspect and nativeSceneWidth size a surface before a renderer exists, and nativeRenderSceneToRgba renders headless for snapshot tests. nativeTakeMissingScripts and nativeAddFont handle fonts, nativeZoom and nativeViewCommand handle pannable scenes, nativeAssetGeneration is a counter that moves when an image finishes loading, and nativeLastError reports the last failure. Errors cross the boundary as integer codes plus a separate error query, since exceptions do not cross JNI cleanly here.

```mermaid
flowchart LR
A[nativeInit] --> B[nativeSetScene]
B --> C[nativeRender]
C --> D[nativeTakeEvents]
C --> E[nativeDestroy]
```

## Assets and system fonts
Lines: 153-193

AssetGeneration is an object holding a Compose mutableLongStateOf. Its poll function reads the native counter and updates the state only when it changed, so Compose recomposes the hosts that read it. This is a small example of observable state: reading a state value inside a composable subscribes that composable to changes.

SystemFontSource answers the renderer's missing scripts. supplyMissing takes the JSON list of scripts the painter needed, parses it with safe casts using as?, and for each script calls supply. The safe cast returns null instead of throwing, and the elvis operator returns early on null. The private supply function returns false below API 29, then scans system fonts, looks for one whose locale list declares the script, and gives the file bytes to nativeAddFont until one is accepted.

## The SurfaceView
Lines: 194-355

OrbitalGameSurfaceView extends SurfaceView and implements SurfaceHolder.Callback. It owns the renderer pointer and a pending scene string. setScene skips identical scenes and queues the scene until the renderer exists. applyScene sets the scene, applies motion, renders, supplies missing fonts and reports whether frames are wanted through the onWantsFrames callback. frame draws at a given clock time and returns whether the loop should continue. applyMotion reads the animator duration scale setting, treating zero as reduced motion.

Input is handled with a ScaleGestureDetector for pinch and a GestureDetector for double tap and long press, both created through anonymous object expressions. onTouchEvent maps a MotionEvent action to a string event type with a when expression, divides coordinates by density to get logical points, cancels a one-finger gesture when a second finger arrives, and drains scene events after touch up or move. drainSceneEvents parses the JSON array and calls onSceneEvent for each item.

The surface callbacks create the renderer in surfaceCreated, resize it in surfaceChanged and destroy it in surfaceDestroyed, resetting the pointer to zero so no later call uses a freed renderer.

```mermaid
stateDiagram-v2
NoRenderer --> Ready : surfaceCreated
Ready --> Ready : surfaceChanged
Ready --> NoRenderer : surfaceDestroyed
```

The Compose wrapper in OrbitalGameCanvas.kt creates this view, and other bridge files reuse AssetGeneration to size canvases.
