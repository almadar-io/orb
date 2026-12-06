## What this file is for
Lines: 1-56

This file renders annotated media on Android: an image, or a block of child content, on which the user can drop numbered pins by tapping. It is a molecule renderer in the Compose shell, with props as JSON, a Modifier and an onEvent callback. The imports show the tools: Coil for async image loading, pointer input for taps, and onSizeChanged to learn the box size.

AnnotatedMediaRenderer first reads the media type. A video type is handed to FallbackRenderer and the function returns early, so unsupported media is explicit. It then reads theme, geometry and density tokens, converts the pin diameter to pixels with LocalDensity, and reads the title, source, place and pin-select event names, a placing flag, the active pin id and the pins.

The box size is kept in remembered state and updated by onSizeChanged. The place lambda turns a tap Offset into percentages of the box, clamps each to 0 to 100 with coerceIn, rounds to one decimal, and calls onEvent with the placement event and an envelope holding x, y and time, but only when placing is on, an event name exists and the box has a size. Sending percentages keeps the position independent of screen size.

```mermaid
sequenceDiagram
User->>Box: tap
Box->>Box: percent of width and height
Box->>onEvent: placeEvent with x and y
```

## The media surface
Lines: 57-88

A Box fills the width. In content mode it holds the child nodes drawn by RenderChild and, when placing, an invisible overlay Box matching the parent size that catches taps. Otherwise it is a muted rounded surface with the tap handler installed by pointerInput and detectTapGestures. The pointerInput key list restarts the handler when placing or the event name changes.

For an image, SubcomposeAsyncImage loads the source with a shared image loader and fills the width. Its content lambda matches on the painter state with a when on types: success draws the image, error draws a muted image icon, and anything else draws an empty box while loading.

## The pins
Lines: 89-117

Each pin is read as a JSON object with x and y numbers; a pin missing either is skipped. A pin is a circle Box aligned to the top start corner and moved with an offset lambda that converts its percentages to pixels and subtracts the radius, so the circle is centered on the point. Resolved pins are muted and the active pin gets a heavy ring border. A click sends the pin-select event with the pin id when an event is named. The pin shows its one-based index, drawn with the content color supplied through CompositionLocalProvider.

The pattern registry, defined elsewhere, maps the pattern name to this function.
