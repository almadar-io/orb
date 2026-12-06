## What this file is for
Lines: 1-18
animated_graphic.kt holds AnimatedGraphicRenderer, the Compose function that draws the animated-graphic pattern: an image or inline SVG shown with a placeholder while it loads. It is in the package generated.patterns.core and sits in the atoms folder, which a comment at line 12 labels a tier of single controls. The wildcard imports bring in layout, Material 3, runtime and kotlinx JSON, and the extra imports bring in Coil's SubcomposeAsyncImage, which loads an image and lets the caller choose what to draw for each load state.

CorePatternRegistry in another file maps the pattern name to this function. Every renderer shares the signature props as a JsonElement, a Modifier and an onEvent callback, and this one never calls onEvent because a graphic has no interaction.

## Choosing the source
Lines: 19-34
The function is marked Composable, so it can read composition locals and emit UI. It reads the palette from LocalAlmadarTheme.current, a composition local, and the alt text with the string reader from RenderersCommon, falling back to aria-label.

The source is either inline SVG markup or an asset URL. When svgContent is not empty, the code builds a data URI string with the MIME constant ALMADAR_SVG_MIME. The markup first goes through almadarResolveSvgColorVars, which replaces theme color variables with real hex colors because the SVG decoder knows no CSS variables, and then android.net.Uri.encode. Otherwise the source is props.assetUrl for src. Both helpers come from other files.

placeholder is a local value whose type is a composable lambda, written as at Composable function type. It draws an image icon in the muted color at twice the default icon size. Keeping it in a value lets two branches reuse it.

```mermaid
flowchart LR
A[svgContent] --> B[data URI]
C[src] --> D[asset URL]
B --> E[source]
D --> E
E --> F[SubcomposeAsyncImage]
```

## Drawing and load states
Lines: 35-59
A Box with a minimum height of five default icon sizes and an accessibility label from almadarLabel holds the content, centered. If the source is empty it draws the placeholder. Otherwise it calls SubcomposeAsyncImage with the shared image loader from rememberAlmadarImageLoader and ContentScale.Fit, so the whole picture shows without cropping. contentDescription is null because the Box already carries the label.

The trailing lambda runs in the scope of the image and reads painter.state. A when expression with is checks shows the image content on Success and the placeholder on Error or any other state, so a loading or failed image never leaves a blank hole. The idea is Kotlin's smart type checks on a sealed state class.

```mermaid
stateDiagram-v2
[*] --> Loading
Loading --> Success : decoded
Loading --> Error : failed
Success --> [*]
```

Within the crate, this renderer is reached through the registry and relies on AtomKit.kt for the loader and the SVG color resolution.
