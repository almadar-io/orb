## What this file is for
Lines: 1-92

This file is the Jetpack Compose layer over the native canvas view. OrbitalGameSurfaceView, defined in the bridge file, does the work; here it is hosted inside a Compose tree so canvas patterns reach the GPU renderer instead of a placeholder box.

OrbitalGameCanvas is a composable function. It takes the scene JSON, a Modifier and an optional event callback. It uses remember to create one surface view per composition, and mutableStateOf with the by delegate for an animating flag. A LaunchedEffect keyed on that flag runs a coroutine only while the scene animates: each loop turn calls withFrameNanos to wait for the next display frame, converts nanoseconds to milliseconds and asks the view to draw. When the view reports a static scene, the flag is cleared and the loop ends. Effects keyed on state restart when the key changes.

AndroidView is the interop point: factory returns the existing view, and update runs on each recomposition to set callbacks and the scene. GameCanvas2dRenderer is the registered entry for canvas, game-canvas and related pattern names; it passes the node props as a string to OrbitalGameCanvas and never composes the draw children itself, since the Rust renderer owns that mapping.

```mermaid
flowchart LR
A[GameCanvas2dRenderer] --> B[OrbitalGameCanvas]
B --> C[AndroidView]
C --> D[SurfaceView]
```

## Learning canvases
Lines: 93-161

orbitalSceneDrawable is a plain function that copies the props into a mutable map, adds a type field, and asks the native side for the scene's aspect. A positive value means the painter can draw it, so a host such as markdown can choose a fallback.

LearningCanvasRenderer serves the math and physics style canvases. It reads the theme mode and canvas theme from composition locals, builds the scene JSON inside remember with keys so it recomputes only when an input changes, and adds a colorScheme field. It computes the aspect ratio, logs and returns when the painter refuses the scene, shows an optional title through TypographyRenderer, and chooses a Modifier with a when expression: natural size, capped width, or fill width with aspectRatio. A final when on the canvas target picks the GPU surface or the raster path, and forwards taps to onEvent after wrapping the payload with eventEnvelope, which is defined elsewhere.

## Composition locals and raster path
Lines: 162-213

OrbitalCanvasTarget is an enum with Surface and Raster. The values LocalOrbitalCanvasTarget, LocalAlmadarCanvasTheme, LocalAlmadarResolvedMotion and LocalAlmadarCanvasNaturalSize are composition locals made with compositionLocalOf. A composition local passes a value down the tree implicitly, with a default when no ancestor provides one. The comments say the theme and motion come from the kernel snapshot and are null outside an app.

OrbitalGameRaster is for snapshot tests. It uses BoxWithConstraints to learn its pixel size, asks the native side for RGBA bytes, converts them with the private rgbaToBitmap function, and shows an Image. The conversion packs four bytes into one ARGB integer with shifts and masks, using and 0xFF to avoid sign extension.

The pattern registry, defined elsewhere, maps pattern names to these renderers. The bridge file supplies every native call used here.
